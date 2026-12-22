import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Trash2 } from 'lucide-react';
import AmountInput from '@/components/common/AmountInput';
import BottomSheet from '@/components/common/BottomSheet';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import FormField from '@/components/common/FormField';
import MoneyText from '@/components/common/MoneyText';
import OfflineSaveNotice from '@/components/common/OfflineSaveNotice';
import SaveBar from '@/components/common/SaveBar';
import SaveError from '@/components/common/SaveError';
import TextInput from '@/components/common/TextInput';
import { Button } from '@/components/ui/button';
import {
  useDeleteExpense,
  useDeleteFunding,
  useDeleteIncome,
  useUpdateExpense,
  useUpdateFunding,
  useUpdateIncome,
} from '@/hooks/useEntryMutations';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { useSubmitGuard } from '@/hooks/useSubmitGuard';
import { useUnsavedInput } from '@/hooks/useUnsavedInput';
import { formatDate, formatFullDate } from '@/lib/date';
import {
  entryKindLabel,
  entryTone,
  amountText,
  parseTypedAmount,
  type EntryItem,
} from '@/lib/entries';
import { toUserError } from '@/lib/errors';
import { saveFailure, type SaveFailure } from '@/lib/save';
import { useSaveFeedbackStore } from '@/store/saveFeedback.store';

interface EditEntrySheetProps {
  entry: EntryItem | null;
  personalCategoryIds: ReadonlySet<string>;
  onClose: () => void;
}

function EditEntryForm({
  entry,
  personalCategoryIds,
  onClose,
}: EditEntrySheetProps & { entry: EntryItem }) {
  const { t } = useTranslation();
  const savedAmount = amountText(entry.amount);
  const [amount, setAmount] = useState(savedAmount);
  const [note, setNote] = useState(entry.note ?? '');
  const [amountError, setAmountError] = useState('');
  const [failure, setFailure] = useState<SaveFailure | null>(null);
  const [askDelete, setAskDelete] = useState(false);

  const updateIncome = useUpdateIncome();
  const updateExpense = useUpdateExpense();
  const updateFunding = useUpdateFunding();
  const deleteIncome = useDeleteIncome();
  const deleteExpense = useDeleteExpense();
  const deleteFunding = useDeleteFunding();
  const update = { income: updateIncome, expense: updateExpense, funding: updateFunding }[
    entry.entryType
  ];
  const remove = { income: deleteIncome, expense: deleteExpense, funding: deleteFunding }[
    entry.entryType
  ];

  const isOnline = useOnlineStatus();
  const { run, busy } = useSubmitGuard();
  const showSaved = useSaveFeedbackStore((s) => s.showSaved);
  useUnsavedInput(amount !== savedAmount || note !== (entry.note ?? ''));

  const kind = entryKindLabel(entry, t);

  const save = async () => {
    const parsed = parseTypedAmount(amount);
    if (parsed === null) return setAmountError(t('entries.errorAmountRequired'));
    if (entry.entryType === 'funding' && parsed <= 0)
      return setAmountError(t('entries.errorAmountPositive'));
    setFailure(null);
    try {
      // An emptied note is sent as '' so that clearing it is really saved.
      await update.mutateAsync({ id: entry.id, payload: { amount: parsed, note: note.trim() } });
      showSaved({
        kind: entry.entryType,
        action: 'updated',
        date: entry.date,
        amount: parsed,
        recordId: entry.id,
      });
      onClose();
    } catch (err) {
      setFailure(saveFailure(err, t));
    }
  };

  const handleDelete = async () => {
    setFailure(null);
    try {
      await remove.mutateAsync(entry.id);
      showSaved({
        kind: entry.entryType,
        action: 'deleted',
        date: entry.date,
        amount: entry.amount,
      });
      setAskDelete(false);
      onClose();
    } catch (err) {
      setAskDelete(false);
      setFailure({
        title: t('debts.deleteFailed'),
        message: t(toUserError(err).messageKey),
      });
    }
  };

  return (
    <>
      <form
        noValidate
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (isOnline) void run(save);
        }}
      >
        <AmountInput
          id="edit-amount"
          value={amount}
          onChange={(val) => {
            setAmount(val);
            setAmountError('');
          }}
          error={amountError}
          isFirstField
        />

        <FormField htmlFor="edit-note" label={t('entries.noteLabel')} optional>
          <TextInput
            id="edit-note"
            maxLength={255}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t('entries.notePlaceholder')}
          />
        </FormField>

        <SaveBar inSheet>
          <SaveError kind={entry.entryType} failure={failure} />
          <Button
            type="submit"
            size="lg"
            className="w-full"
            loading={busy}
            disabled={!isOnline}
            aria-describedby={!isOnline ? 'edit-offline-notice' : undefined}
          >
            {t(busy ? 'common.saving' : 'entries.updateEntry')}
          </Button>
          {!isOnline && <OfflineSaveNotice id="edit-offline-notice" />}
        </SaveBar>

        <div className="border-t border-border pt-4">
          <p className="text-sm text-muted-foreground">
            {t(entry.entryType === 'income' ? 'entries.fixedDateHint' : 'entries.fixedFieldsHint')}
          </p>
          <Button
            type="button"
            variant="destructive-outline"
            className="mt-3 w-full"
            disabled={!isOnline || busy}
            onClick={() => setAskDelete(true)}
          >
            <Trash2 aria-hidden="true" />
            {t('entries.deleteEntry')}
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={askDelete}
        onOpenChange={setAskDelete}
        title={t('entries.deleteConfirmTitle')}
        subject={
          <>
            <MoneyText
              amount={entry.amount}
              tone={entryTone(entry, personalCategoryIds)}
              showSign
              size="lg"
            />
            <p className="text-sm text-foreground">
              {[t(`save.kinds.${entry.entryType}`), kind, formatDate(entry.date)]
                .filter(Boolean)
                .join(' · ')}
            </p>
            {entry.note && <p className="text-sm text-muted-foreground">{entry.note}</p>}
          </>
        }
        message={t('entries.deleteConfirmMessage')}
        confirmLabel={t('entries.delete')}
        onConfirm={() => void handleDelete()}
        loading={remove.isPending}
      />
    </>
  );
}

export function EditEntrySheet({ entry, personalCategoryIds, onClose }: EditEntrySheetProps) {
  const { t } = useTranslation();
  if (!entry) return null;

  return (
    <BottomSheet
      open
      onOpenChange={(open) => !open && onClose()}
      title={t('entries.editEntry')}
      description={[
        t(`save.kinds.${entry.entryType}`),
        entryKindLabel(entry, t),
        formatFullDate(entry.date),
      ]
        .filter(Boolean)
        .join(' · ')}
    >
      <EditEntryForm
        key={entry.id}
        entry={entry}
        personalCategoryIds={personalCategoryIds}
        onClose={onClose}
      />
    </BottomSheet>
  );
}
