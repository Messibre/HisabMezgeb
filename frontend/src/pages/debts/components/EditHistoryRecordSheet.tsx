import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Trash2 } from 'lucide-react';
import AmountInput from '@/components/common/AmountInput';
import BottomSheet from '@/components/common/BottomSheet';
import ConfirmStep from '@/components/common/ConfirmStep';
import FormField from '@/components/common/FormField';
import OfflineSaveNotice from '@/components/common/OfflineSaveNotice';
import SaveBar from '@/components/common/SaveBar';
import SaveError from '@/components/common/SaveError';
import TextInput from '@/components/common/TextInput';
import { Button } from '@/components/ui/button';
import {
  useDeleteBorrowRecord,
  useDeletePayment,
  useUpdateBorrowRecord,
  useUpdatePayment,
} from '@/hooks/useDebtCustomerDetail';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { useSubmitGuard } from '@/hooks/useSubmitGuard';
import { useUnsavedInput } from '@/hooks/useUnsavedInput';
import { formatFullDate } from '@/lib/date';
import { amountText, parseTypedAmount } from '@/lib/entries';
import { toUserError } from '@/lib/errors';
import { saveFailure, type SaveFailure } from '@/lib/save';
import { formatMoney } from '@/lib/money';
import { useSaveFeedbackStore } from '@/store/saveFeedback.store';
import type { DebtCustomer, DebtHistoryItem } from '@/types/api';
import { cents } from '../debts';
import { FittedMoney } from './FittedMoney';

interface EditRecordProps {
  customer: DebtCustomer;
  record: DebtHistoryItem;
  onClose: () => void;
}

function EditRecordForm({ customer, record, onClose }: EditRecordProps) {
  const { t } = useTranslation();
  const isDebt = record.kind === 'borrow';
  const savedAmount = amountText(record.amount);
  const savedItems = record.itemsDescription ?? '';

  const [amount, setAmount] = useState(savedAmount);
  const [items, setItems] = useState(savedItems);
  /** null until he types: an untouched note is neither shown as empty nor overwritten. */
  const [typedNote, setTypedNote] = useState<string | null>(null);
  const [amountError, setAmountError] = useState('');
  const [itemsError, setItemsError] = useState('');
  const [failure, setFailure] = useState<SaveFailure | null>(null);
  const [deleteFailure, setDeleteFailure] = useState('');
  const [askDelete, setAskDelete] = useState(false);
  const deleteRef = useRef<HTMLButtonElement>(null);
  const amountRef = useRef<HTMLInputElement>(null);
  const itemsRef = useRef<HTMLInputElement>(null);

  // A server older than this app does not send notes: say so, and never overwrite one unseen.
  const noteIsUnread = record.note === undefined;
  const updateBorrow = useUpdateBorrowRecord();
  const updatePayment = useUpdatePayment();
  const deleteBorrow = useDeleteBorrowRecord();
  const deletePayment = useDeletePayment();
  const isDeleting = deleteBorrow.isPending || deletePayment.isPending;

  const isOnline = useOnlineStatus();
  const { run, busy } = useSubmitGuard();
  const showSaved = useSaveFeedbackStore((s) => s.showSaved);
  useUnsavedInput(amount !== savedAmount || items !== savedItems || typedNote !== null);

  const typed = parseTypedAmount(amount);
  // Without this record the customer would owe this much; a payment can be at most that.
  const mostPayable = (cents(customer.balance) + cents(record.amount)) / 100;
  // The server lets a debt drop below what was already paid. The extra payment would then
  // silently cancel the next debts, so he is asked to correct the payment first.
  const paidMoreThan = (debtAmount: number) =>
    isDebt && cents(customer.balance) - cents(record.amount) + cents(debtAmount) < 0;
  // Shown while he types: one more digit never makes a payment that is too large right again.
  const tooMuch =
    !isDebt && typed !== null && cents(typed) > cents(mostPayable)
      ? t('debts.paymentMaxError', { balance: formatMoney(mostPayable) })
      : '';

  const save = async () => {
    const wrongAmount =
      typed === null
        ? t('entries.errorAmountRequired')
        : typed <= 0
          ? t('entries.errorAmountPositive')
          : paidMoreThan(typed)
            ? t('debts.overpaidWarning')
            : tooMuch;
    const wrongItems = isDebt && !items.trim() ? t('debts.itemsRequired') : '';
    setAmountError(wrongAmount);
    setItemsError(wrongItems);
    if (typed === null || wrongAmount || wrongItems) {
      (wrongAmount ? amountRef : itemsRef).current?.focus();
      return;
    }

    setFailure(null);
    // An emptied note is sent as '' so that clearing it is really saved.
    const changes = { amount: typed, ...(typedNote === null ? {} : { note: typedNote.trim() }) };
    try {
      if (isDebt) {
        await updateBorrow.mutateAsync({
          customerId: customer.id,
          recordId: record.id,
          payload: { ...changes, itemsDescription: items.trim() },
        });
      } else {
        await updatePayment.mutateAsync({
          customerId: customer.id,
          paymentId: record.id,
          payload: changes,
        });
      }
      showSaved({
        kind: record.kind,
        action: 'updated',
        name: customer.name,
        date: record.date,
        amount: typed,
        recordId: record.id,
      });
      onClose();
    } catch (err) {
      setFailure(saveFailure(err, t));
    }
  };

  const handleDelete = async () => {
    setDeleteFailure('');
    try {
      if (isDebt) {
        await deleteBorrow.mutateAsync({ customerId: customer.id, recordId: record.id });
      } else {
        await deletePayment.mutateAsync({ customerId: customer.id, paymentId: record.id });
      }
      showSaved({
        kind: record.kind,
        action: 'deleted',
        name: customer.name,
        date: record.date,
        amount: record.amount,
      });
      onClose();
    } catch (err) {
      setAskDelete(false);
      setDeleteFailure(t(toUserError(err).messageKey));
    }
  };

  const keepRecord = () => {
    if (isDeleting) return;
    setAskDelete(false);
    // The button is hidden until the form is back.
    requestAnimationFrame(() => deleteRef.current?.focus());
  };
  const deleteTitle = isDebt ? 'debts.deleteDebtTitle' : 'debts.deletePaymentTitle';

  return (
    <BottomSheet
      open
      onOpenChange={(open) => !open && !isDeleting && onClose()}
      onBack={() => {
        if (!askDelete) return onClose();
        keepRecord();
        return false;
      }}
      title={t(askDelete ? deleteTitle : isDebt ? 'debts.editDebt' : 'debts.editPayment')}
      description={
        !askDelete && (
          <>
            <span className="block">{customer.name}</span>
            <span className="block">{formatFullDate(record.date)}</span>
          </>
        )
      }
    >
      <form
        noValidate
        hidden={askDelete}
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (isOnline) void run(save);
        }}
      >
        <AmountInput
          ref={amountRef}
          id="edit-record-amount"
          value={amount}
          onChange={(val) => {
            setAmount(val);
            setAmountError('');
          }}
          error={amountError || tooMuch}
          isFirstField
        />

        {isDebt && (
          <FormField
            htmlFor="edit-record-items"
            label={t('debts.itemsDescriptionLabel')}
            error={itemsError}
          >
            <TextInput
              ref={itemsRef}
              id="edit-record-items"
              maxLength={500}
              value={items}
              hasError={!!itemsError}
              aria-describedby={itemsError ? 'edit-record-items-error' : undefined}
              onChange={(e) => {
                setItems(e.target.value);
                setItemsError('');
              }}
              placeholder={t('debts.itemsPlaceholder')}
            />
          </FormField>
        )}

        <FormField
          htmlFor="edit-record-note"
          label={t('debts.noteLabel')}
          optional
          helperText={noteIsUnread ? t('debts.noteUnread') : undefined}
        >
          <TextInput
            id="edit-record-note"
            maxLength={500}
            value={typedNote ?? record.note ?? ''}
            aria-describedby={noteIsUnread ? 'edit-record-note-helper' : undefined}
            onChange={(e) => setTypedNote(e.target.value)}
          />
        </FormField>

        <SaveBar inSheet>
          <SaveError kind={record.kind} failure={failure} />
          <Button
            type="submit"
            size="lg"
            className="w-full"
            loading={busy}
            disabled={!isOnline}
            aria-describedby={!isOnline ? 'edit-record-offline-notice' : undefined}
          >
            {t(busy ? 'common.saving' : 'entries.updateEntry')}
          </Button>
          {!isOnline && <OfflineSaveNotice id="edit-record-offline-notice" />}
        </SaveBar>

        <div className="border-t border-border pt-4">
          <p className="text-sm text-muted-foreground">{t('entries.fixedDateHint')}</p>
          {deleteFailure && (
            <p role="alert" className="mt-3 text-sm font-semibold text-destructive">
              {t('debts.deleteFailed')} {deleteFailure}
            </p>
          )}
          <Button
            type="button"
            variant="destructive-outline"
            className="mt-3 w-full"
            disabled={!isOnline || busy || paidMoreThan(0)}
            aria-describedby={paidMoreThan(0) ? 'delete-blocked' : undefined}
            ref={deleteRef}
            onClick={() => setAskDelete(true)}
          >
            <Trash2 aria-hidden="true" />
            {t(isDebt ? 'debts.deleteDebt' : 'debts.deletePayment')}
          </Button>
          {paidMoreThan(0) && (
            <p id="delete-blocked" className="mt-2 text-sm text-foreground">
              {t('debts.deleteBlocked')}
            </p>
          )}
        </div>
      </form>

      {askDelete && (
        <ConfirmStep
          subject={
            <>
              <p className="@container">
                <FittedMoney amount={record.amount} tone={isDebt ? 'owed' : 'default'} />
              </p>
              <p className="break-words text-sm text-foreground">{customer.name}</p>
              <p className="text-sm text-foreground">{formatFullDate(record.date)}</p>
              {savedItems && (
                <p className="break-words text-sm text-muted-foreground">{savedItems}</p>
              )}
            </>
          }
          message={t(isDebt ? 'debts.deleteDebtMessage' : 'debts.deletePaymentMessage')}
          confirmLabel={t(isDebt ? 'debts.deleteDebt' : 'debts.deletePayment')}
          onConfirm={() => void handleDelete()}
          onCancel={keepRecord}
          loading={isDeleting}
        />
      )}
    </BottomSheet>
  );
}

/** Changes or deletes one debt or payment. */
export function EditHistoryRecordSheet({
  record,
  ...rest
}: Omit<EditRecordProps, 'record'> & { record: DebtHistoryItem | null }) {
  return record && <EditRecordForm key={record.id} record={record} {...rest} />;
}
