import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import AmountInput from '@/components/common/AmountInput';
import BottomSheet from '@/components/common/BottomSheet';
import DateChoice from '@/components/common/DateChoice';
import DraftNotice from '@/components/common/DraftNotice';
import FormField from '@/components/common/FormField';
import OfflineSaveNotice from '@/components/common/OfflineSaveNotice';
import SaveBar from '@/components/common/SaveBar';
import SaveError from '@/components/common/SaveError';
import TextInput from '@/components/common/TextInput';
import { Button } from '@/components/ui/button';
import { useCreateBorrowRecord } from '@/hooks/useDebtCustomerDetail';
import { useCreateDebtCustomer, useDebtCustomers } from '@/hooks/useDebtCustomers';
import { useFormDraft } from '@/hooks/useFormDraft';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { useSubmitGuard } from '@/hooks/useSubmitGuard';
import { useUnsavedInput } from '@/hooks/useUnsavedInput';
import { isFutureDate, todayLocal } from '@/lib/date';
import { parseTypedAmount } from '@/lib/entries';
import {
  newRecordId,
  saveFailure,
  unsureFailure,
  unsureIdAfter,
  type SaveFailure,
} from '@/lib/save';
import { useSaveFeedbackStore } from '@/store/saveFeedback.store';
import { needsAnswer, type CustomerChoice } from '../debts';
import { CustomerPicker } from './CustomerPicker';

interface Person {
  id: string;
  name: string;
}

interface BorrowFormProps {
  /** Known when the sheet opens from a customer's own page; otherwise he says who it is. */
  customer?: Person;
  /** A name he already typed in the search box. */
  initialName?: string;
  /** Opens the saved record again, for "Edit" in the message. */
  onEditRecord: (customerId: string, recordId: string) => void;
  /** The server confirmed the debt for this person. */
  onSaved?: (customerId: string) => void;
}

interface AddBorrowSheetProps extends BorrowFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function BorrowForm({
  customer,
  initialName = '',
  onEditRecord,
  onSaved,
  onClose,
}: BorrowFormProps & { onClose: () => void }) {
  const { t } = useTranslation();
  const today = todayLocal();
  const [who, setWho] = useState<CustomerChoice>(
    customer ? { kind: 'someone', ...customer } : { kind: 'typing', name: initialName }
  );
  const [amount, setAmount] = useState('');
  const [items, setItems] = useState('');
  const [date, setDate] = useState(today);
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<{ who?: string; amount?: string; items?: string }>({});
  const [failure, setFailure] = useState<SaveFailure | null>(null);
  /** Not empty while nobody knows whether this debt was saved. Then only the same one can be sent. */
  const [unsureId, setUnsureId] = useState('');
  const whoRef = useRef<HTMLInputElement>(null);
  const amountRef = useRef<HTMLInputElement>(null);
  const itemsRef = useRef<HTMLInputElement>(null);

  const { data: customers = [] } = useDebtCustomers();
  const createCustomer = useCreateDebtCustomer();
  const createBorrow = useCreateBorrowRecord();
  const isOnline = useOnlineStatus();
  const { run, busy } = useSubmitGuard();
  const showSaved = useSaveFeedbackStore((s) => s.showSaved);

  const isNewPerson = who.kind !== 'someone';

  const draftKey = `borrow:${customer?.id ?? 'new'}`;
  const { wasRestored, forget } = useFormDraft(
    draftKey,
    {
      unsureId,
      amount,
      itemsDescription: items,
      note,
      date: date === today ? '' : date,
      ...(customer ? {} : { name: who.name, customerId: who.kind === 'someone' ? who.id : '' }),
    },
    (draft) => {
      // A name typed just now is another debt: never put an older amount next to it.
      if (initialName && draft.name !== initialName) return false;
      if (draft.unsureId) setUnsureId(draft.unsureId);
      if (draft.amount) setAmount(draft.amount);
      if (draft.itemsDescription) setItems(draft.itemsDescription);
      if (draft.note) setNote(draft.note);
      if (draft.date) setDate(draft.date);
      if (!customer && draft.name) {
        setWho(
          draft.customerId
            ? { kind: 'someone', id: draft.customerId, name: draft.name }
            : { kind: 'typing', name: draft.name }
        );
      }
    }
  );
  useUnsavedInput(!!amount || !!items || !!note || (!customer && !!who.name));

  const startFresh = () => {
    forget();
    if (!customer) setWho({ kind: 'typing', name: '' });
    setAmount('');
    setItems('');
    setDate(today);
    setNote('');
    setErrors({});
    setFailure(null);
    setUnsureId('');
    (customer ? amountRef : whoRef).current?.focus();
  };

  const validate = (): number | null => {
    const parsed = parseTypedAmount(amount);
    const found = {
      who: !who.name.trim()
        ? t('debts.nameRequired')
        : !unsureId && needsAnswer(who, customers)
          ? t('debts.sameNameError')
          : undefined,
      amount:
        parsed === null
          ? t('entries.errorAmountRequired')
          : parsed <= 0
            ? t('entries.errorAmountPositive')
            : isFutureDate(date)
              ? t('entries.errorFutureDate')
              : undefined,
      items: items.trim() ? undefined : t('debts.itemsRequired'),
    };
    setErrors(found);
    const first = found.who ? whoRef : found.amount ? amountRef : found.items ? itemsRef : null;
    first?.current?.focus();
    return first ? null : parsed;
  };

  const save = async () => {
    const parsed = validate();
    if (parsed === null) return;
    setFailure(null);
    const id = unsureId || newRecordId();
    try {
      let person: Person;
      if (who.kind === 'someone') {
        person = who;
      } else {
        const created = await createCustomer.mutateAsync({
          id,
          name: who.name.trim(),
          note: note.trim() || undefined,
        });
        person = { id: created.id, name: created.name };
        // If the debt itself fails now, trying again must not add the same person twice.
        setWho({ kind: 'someone', ...person });
        setNote('');
      }
      const record = await createBorrow.mutateAsync({
        customerId: person.id,
        payload: {
          id,
          date,
          amount: parsed,
          itemsDescription: items.trim(),
          note: isNewPerson ? undefined : note.trim() || undefined,
        },
      });
      forget();
      showSaved({
        kind: 'borrow',
        name: person.name,
        date,
        amount: parsed,
        recordId: record.id,
        onFix: () => onEditRecord(person.id, record.id),
      });
      onClose();
      onSaved?.(person.id);
    } catch (err) {
      setFailure(saveFailure(err, t));
      setUnsureId(unsureIdAfter(err, id, !!unsureId));
    }
  };

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (isOnline) void run(save);
      }}
    >
      {wasRestored && <DraftNotice onStartFresh={startFresh} />}

      <fieldset disabled={!!unsureId} className="min-w-0 space-y-5">
        {!customer && (
          <CustomerPicker
            value={who}
            customers={customers}
            inputRef={whoRef}
            error={errors.who}
            onChange={(next) => {
              setWho(next);
              setErrors((prev) => ({ ...prev, who: undefined }));
            }}
          />
        )}

        <AmountInput
          ref={amountRef}
          id="borrow-amount"
          value={amount}
          onChange={(val) => {
            setAmount(val);
            setErrors((prev) => ({ ...prev, amount: undefined }));
          }}
          error={errors.amount}
          isFirstField={!!customer}
        />

        <FormField
          htmlFor="borrow-items"
          label={t('debts.itemsDescriptionLabel')}
          error={errors.items}
        >
          <TextInput
            ref={itemsRef}
            id="borrow-items"
            maxLength={500}
            value={items}
            hasError={!!errors.items}
            aria-describedby={errors.items ? 'borrow-items-error' : undefined}
            onChange={(e) => {
              setItems(e.target.value);
              setErrors((prev) => ({ ...prev, items: undefined }));
            }}
            placeholder={t('debts.itemsPlaceholder')}
          />
        </FormField>

        <DateChoice id="borrow-date" value={date} onChange={setDate} />

        <FormField
          htmlFor="borrow-note"
          label={t(isNewPerson ? 'debts.contactLabel' : 'debts.noteLabel')}
          optional
        >
          <TextInput
            id="borrow-note"
            maxLength={500}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={isNewPerson ? t('debts.notePlaceholder') : undefined}
          />
        </FormField>
      </fieldset>

      <SaveBar inSheet>
        <SaveError kind="borrow" failure={failure ?? (unsureId ? unsureFailure(t) : null)} />
        <Button
          type="submit"
          size="lg"
          className="w-full"
          loading={busy}
          disabled={!isOnline}
          aria-describedby={!isOnline ? 'borrow-offline-notice' : undefined}
        >
          {t(busy ? 'common.saving' : 'debts.saveBorrow')}
        </Button>
        {!isOnline && <OfflineSaveNotice id="borrow-offline-notice" />}
      </SaveBar>
    </form>
  );
}

export function AddBorrowSheet({ open, onOpenChange, ...form }: AddBorrowSheetProps) {
  const { t } = useTranslation();
  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t('debts.addBorrow')}
      description={form.customer?.name}
    >
      <BorrowForm {...form} onClose={() => onOpenChange(false)} />
    </BottomSheet>
  );
}
