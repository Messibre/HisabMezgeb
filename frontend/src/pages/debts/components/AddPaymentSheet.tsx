import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import AmountInput from '@/components/common/AmountInput';
import BottomSheet from '@/components/common/BottomSheet';
import ChoiceGroup from '@/components/common/ChoiceGroup';
import DateChoice from '@/components/common/DateChoice';
import FormField from '@/components/common/FormField';
import { LedgerList } from '@/components/common/LedgerList';
import OfflineSaveNotice from '@/components/common/OfflineSaveNotice';
import SaveError from '@/components/common/SaveError';
import TextInput from '@/components/common/TextInput';
import { Button } from '@/components/ui/button';
import { useCreatePayment } from '@/hooks/useDebtCustomerDetail';
import { clearDraft, useFormDraft } from '@/hooks/useFormDraft';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { useSubmitGuard } from '@/hooks/useSubmitGuard';
import { useUnsavedInput } from '@/hooks/useUnsavedInput';
import { isFutureDate, todayLocal } from '@/lib/date';
import { amountText, parseTypedAmount } from '@/lib/entries';
import { toUserError } from '@/lib/errors';
import { formatMoney } from '@/lib/money';
import { useSaveFeedbackStore } from '@/store/saveFeedback.store';
import { cents } from '../debts';
import { FittedMoney } from './FittedMoney';

interface PaymentFormProps {
  customer: { id: string; name: string; balance: number };
  onEditRecord: (customerId: string, recordId: string) => void;
}

interface AddPaymentSheetProps extends PaymentFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function PaymentForm({
  customer,
  onEditRecord,
  onClose,
}: PaymentFormProps & { onClose: () => void }) {
  const { t } = useTranslation();
  const today = todayLocal();
  const { balance } = customer;
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(today);
  const [note, setNote] = useState('');
  const [amountError, setAmountError] = useState('');
  const [failure, setFailure] = useState('');
  const amountRef = useRef<HTMLInputElement>(null);

  const createPayment = useCreatePayment();
  const isOnline = useOnlineStatus();
  const { run, busy } = useSubmitGuard();
  const showSaved = useSaveFeedbackStore((s) => s.showSaved);

  const draftKey = `payment:${customer.id}`;
  useFormDraft(draftKey, { amount, note, date: date === today ? '' : date }, (draft) => {
    if (draft.amount) setAmount(draft.amount);
    if (draft.note) setNote(draft.note);
    if (draft.date) setDate(draft.date);
  });
  useUnsavedInput(!!amount || !!note);

  const typed = parseTypedAmount(amount);
  // Only a preview of what the server will work out; whole cents, so 0.30 stays 0.30.
  const left = typed === null ? null : (cents(balance) - cents(typed)) / 100;
  const isTooMuch = left !== null && left < 0;
  const tooMuch = isTooMuch ? t('debts.paymentMaxError', { balance: formatMoney(balance) }) : '';

  const save = async () => {
    const error =
      typed === null
        ? t('entries.errorAmountRequired')
        : typed <= 0
          ? t('entries.errorAmountPositive')
          : isFutureDate(date)
            ? t('entries.errorFutureDate')
            : tooMuch;
    if (typed === null || error) {
      setAmountError(error);
      amountRef.current?.focus();
      return;
    }
    setFailure('');
    try {
      const { payment } = await createPayment.mutateAsync({
        customerId: customer.id,
        payload: { date, amount: typed, note: note.trim() || undefined },
      });
      clearDraft(draftKey);
      showSaved({
        kind: 'payment',
        name: customer.name,
        date,
        amount: typed,
        recordId: payment.id,
        onFix: () => onEditRecord(customer.id, payment.id),
      });
      onClose();
    } catch (err) {
      setFailure(t(toUserError(err).messageKey));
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
      <ChoiceGroup
        label={t('debts.howMuchPaid')}
        choices={[
          { value: 'full', label: t('debts.fullAmount') },
          { value: 'part', label: t('debts.partOfIt') },
        ]}
        value={left === 0 ? 'full' : 'part'}
        onChange={(next) => {
          setAmountError('');
          setAmount(next === 'full' ? amountText(balance) : '');
          if (next === 'part') amountRef.current?.focus();
        }}
      />

      <div className="space-y-3">
        <AmountInput
          ref={amountRef}
          id="payment-amount"
          value={amount}
          onChange={(val) => {
            setAmount(val);
            setAmountError('');
          }}
          error={amountError || tooMuch}
        />

        <LedgerList>
          {[
            { label: t('debts.owesNow'), amount: balance },
            { label: t('debts.leftAfter'), amount: isTooMuch ? null : (left ?? balance) },
          ].map((row) => (
            <div
              key={row.label}
              className="@container flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 px-4 py-3"
            >
              <span className="min-w-0 text-sm font-medium text-foreground">{row.label}</span>
              <FittedMoney amount={row.amount} className="ml-auto text-right" />
            </div>
          ))}
        </LedgerList>
      </div>

      <DateChoice id="payment-date" value={date} onChange={setDate} />

      <FormField htmlFor="payment-note" label={t('debts.noteLabel')} optional>
        <TextInput
          id="payment-note"
          maxLength={500}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </FormField>

      <SaveError kind="payment" message={failure} />

      <div>
        <p className="mb-3 text-sm text-muted-foreground">{t('debts.paymentAmountHelper')}</p>
        <Button
          type="submit"
          size="lg"
          className="w-full"
          loading={busy}
          disabled={!isOnline}
          aria-describedby={!isOnline ? 'payment-offline-notice' : undefined}
        >
          {t(busy ? 'common.saving' : 'debts.savePayment')}
        </Button>
        {!isOnline && <OfflineSaveNotice id="payment-offline-notice" />}
      </div>
    </form>
  );
}

export function AddPaymentSheet({ open, onOpenChange, ...form }: AddPaymentSheetProps) {
  const { t } = useTranslation();
  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t('debts.addPayment')}
      description={form.customer.name}
    >
      <PaymentForm {...form} onClose={() => onOpenChange(false)} />
    </BottomSheet>
  );
}
