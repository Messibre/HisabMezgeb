import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CircleCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AmountInput from '@/components/common/AmountInput';
import ChoiceGroup from '@/components/common/ChoiceGroup';
import DateChoice from '@/components/common/DateChoice';
import ErrorState from '@/components/common/ErrorState';
import FormField from '@/components/common/FormField';
import MoneyText from '@/components/common/MoneyText';
import OfflineSaveNotice from '@/components/common/OfflineSaveNotice';
import SaveBar from '@/components/common/SaveBar';
import { SkeletonBlock } from '@/components/common/SkeletonRow';
import TextInput from '@/components/common/TextInput';
import { useCreateExpense } from '@/hooks/useCreateExpense';
import { useCreateFunding } from '@/hooks/useCreateFunding';
import { useCreateIncome } from '@/hooks/useCreateIncome';
import { useEntryHistory } from '@/hooks/useEntryHistory';
import { useExpenseCategories } from '@/hooks/useExpenseCategories';
import { clearDraft, useFormDraft } from '@/hooks/useFormDraft';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { useSubmitGuard } from '@/hooks/useSubmitGuard';
import { useUnsavedInput } from '@/hooks/useUnsavedInput';
import { categoryLabel } from '@/lib/categories';
import { formatDate, isFutureDate, todayLocal } from '@/lib/date';
import { entryTone, parseTypedAmount, type EntryItem, type EntryType } from '@/lib/entries';
import { toUserError } from '@/lib/errors';
import { useSaveFeedbackStore } from '@/store/saveFeedback.store';
import type { ExpenseCategory, ExpenseWithCategory, FundingEntry, IncomeEntry } from '@/types/api';

interface EntryFormProps {
  type: EntryType;
  date: string;
  onDateChange: (ymd: string) => void;
  onEdit: (entry: EntryItem) => void;
  personalCategoryIds: ReadonlySet<string>;
  /** Opens the keyboard at once; only when he came here to type an amount. */
  focusAmount?: boolean;
}

const FUNDING_TYPES = [
  { value: 'salary_injection', labelKey: 'entries.salaryIn' },
  { value: 'borrowed_in', labelKey: 'entries.borrowedIn' },
  { value: 'borrowed_repaid', labelKey: 'entries.borrowedRepaid' },
] as const;

export function EntryForm({
  type,
  date,
  onDateChange,
  onEdit,
  personalCategoryIds,
  focusAmount = false,
}: EntryFormProps) {
  const { t } = useTranslation();
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [fundingType, setFundingType] = useState<FundingEntry['type'] | ''>('');
  const [amountError, setAmountError] = useState('');
  /** For the category of an expense or the kind of extra money. */
  const [kindError, setKindError] = useState('');
  /** The server refused a second entry that this phone could not load. */
  const [refusedAsDuplicate, setRefusedAsDuplicate] = useState(false);
  const amountRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (focusAmount) amountRef.current?.focus();
  }, [focusAmount]);

  const createIncome = useCreateIncome();
  const createExpense = useCreateExpense();
  const createFunding = useCreateFunding();
  const categoriesQuery = useExpenseCategories();
  const isOnline = useOnlineStatus();
  const { run, busy } = useSubmitGuard();
  const showSaved = useSaveFeedbackStore((s) => s.showSaved);
  const showFailed = useSaveFeedbackStore((s) => s.showFailed);

  // Unsaved typed fields survive a reload, separately for each tab.
  const draftKey = `entries:${type}`;
  useFormDraft(draftKey, { amount, note, categoryId }, (draft) => {
    if (draft.amount) setAmount(draft.amount);
    if (draft.note) setNote(draft.note);
    if (draft.categoryId) setCategoryId(draft.categoryId);
  });
  useUnsavedInput(!!amount || !!note);

  // One income per day and one expense per category and day: ask about exactly this day,
  // whatever period the list shows. Extra money can repeat, so it is not asked.
  const checksDuplicates = type !== 'funding';
  const dayQuery = useEntryHistory(
    type,
    checksDuplicates ? date : '',
    checksDuplicates ? date : ''
  );
  const recorded = useMemo<EntryItem | null>(() => {
    if (type === 'income') {
      const found = (dayQuery.data as IncomeEntry[] | undefined)?.find(
        (e) => e.date.slice(0, 10) === date
      );
      return found ? { entryType: 'income', ...found } : null;
    }
    if (type === 'expense' && categoryId) {
      const found = (dayQuery.data as ExpenseWithCategory[] | undefined)?.find(
        (e) => e.date.slice(0, 10) === date && e.categoryId === categoryId
      );
      return found ? { entryType: 'expense', ...found } : null;
    }
    return null;
  }, [type, dayQuery.data, date, categoryId]);

  const activeCategories = (categoriesQuery.data ?? []).filter((c) => c.isActive);
  const categoryChoices = (group: ExpenseCategory['group']) =>
    activeCategories
      .filter((c) => c.group === group)
      .map((c) => ({ value: c.id, label: categoryLabel(c.name, t) }));

  const chooseCategory = (id: string) => {
    setCategoryId(id);
    setKindError('');
    setRefusedAsDuplicate(false);
  };

  const validate = (): number | null => {
    const parsed = parseTypedAmount(amount);
    let error = '';
    if (parsed === null) error = t('entries.errorAmountRequired');
    else if (type === 'funding' && parsed <= 0) error = t('entries.errorAmountPositive');
    else if (isFutureDate(date)) error = t('entries.errorFutureDate');
    const missingKind =
      type === 'expense' && !categoryId
        ? t('entries.errorCategoryRequired')
        : type === 'funding' && !fundingType
          ? t('entries.errorFundingTypeRequired')
          : '';

    setAmountError(error);
    setKindError(missingKind);
    if (error) amountRef.current?.focus();
    return error || missingKind ? null : parsed;
  };

  const save = async () => {
    const parsed = validate();
    if (parsed === null) return;
    setRefusedAsDuplicate(false);
    const fields = { date, amount: parsed, note: note.trim() || undefined };

    try {
      let saved: EntryItem;
      if (type === 'income') {
        saved = { entryType: 'income', ...(await createIncome.mutateAsync(fields)) };
      } else if (type === 'expense') {
        saved = {
          entryType: 'expense',
          ...(await createExpense.mutateAsync({ ...fields, categoryId })),
        };
      } else {
        if (!fundingType) return;
        saved = {
          entryType: 'funding',
          ...(await createFunding.mutateAsync({ ...fields, type: fundingType })),
        };
      }
      const categoryName = activeCategories.find((c) => c.id === categoryId)?.name;
      const entry =
        saved.entryType === 'expense' && categoryName ? { ...saved, categoryName } : saved;
      showSaved({
        kind: type,
        date,
        amount: parsed,
        recordId: saved.id,
        onFix: () => onEdit(entry),
      });
      clearDraft(draftKey);
      setAmount('');
      setNote('');
      setCategoryId('');
      setFundingType('');
    } catch (err: unknown) {
      if ((err as { response?: { status?: number } })?.response?.status === 409) {
        // Another phone recorded it first. Load it so he can open it.
        setRefusedAsDuplicate(true);
        void dayQuery.refetch();
      } else {
        showFailed({ kind: type, message: t(toUserError(err).messageKey) });
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Offline, nothing can be saved: never pretend it was.
    if (!isOnline || recorded) return;
    void run(save);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Today's income is already there: show it instead of an empty box that cannot be saved. */}
      {!(type === 'income' && recorded) && (
        <AmountInput
          ref={amountRef}
          id="entry-amount"
          value={amount}
          onChange={(val) => {
            setAmount(val);
            setAmountError('');
          }}
          helperText={
            type === 'income'
              ? t(
                  date === todayLocal()
                    ? 'entries.incomeAmountHelper'
                    : 'entries.incomeAmountHelperOther'
                )
              : undefined
          }
          error={amountError}
        />
      )}

      {type === 'expense' &&
        (categoriesQuery.isError ? (
          <ErrorState
            message={t(toUserError(categoriesQuery.error).messageKey)}
            onRetry={() => void categoriesQuery.refetch()}
          />
        ) : categoriesQuery.isLoading ? (
          <SkeletonBlock className="h-28 w-full rounded-lg" />
        ) : (
          <div className="space-y-4">
            <ChoiceGroup
              layout="wrap"
              label={t('entries.businessGroup')}
              choices={categoryChoices('business')}
              value={categoryId}
              onChange={chooseCategory}
            />
            <ChoiceGroup
              layout="wrap"
              label={t('entries.personalGroup')}
              choices={categoryChoices('personal')}
              value={categoryId}
              onChange={chooseCategory}
            />
            {kindError && (
              <p role="alert" className="text-sm font-medium text-destructive">
                {kindError}
              </p>
            )}
          </div>
        ))}

      {type === 'funding' && (
        <ChoiceGroup
          layout="wrap"
          label={t('entries.fundingTypeLabel')}
          choices={FUNDING_TYPES.map((f) => ({ value: f.value, label: t(f.labelKey) }))}
          value={fundingType}
          onChange={(next) => {
            setFundingType(next);
            setKindError('');
          }}
          error={kindError}
        />
      )}

      <DateChoice
        id="entry-date"
        value={date}
        onChange={(ymd) => {
          onDateChange(ymd);
          setRefusedAsDuplicate(false);
        }}
      />

      {recorded || refusedAsDuplicate ? (
        <div role="status" className="rounded-xl border border-border bg-card p-5 text-center">
          <p className="flex items-center justify-center gap-2 text-sm font-semibold text-foreground">
            <CircleCheck className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
            {t('entries.duplicateRecorded', { date: formatDate(date) })}
          </p>
          {recorded && (
            <>
              <MoneyText
                amount={recorded.amount}
                tone={entryTone(recorded, personalCategoryIds)}
                size="xl"
                showSign
                className="mt-2"
              />
              {recorded.note && (
                <p className="mt-1 text-sm text-muted-foreground">{recorded.note}</p>
              )}
              <p className="mt-3 text-sm text-muted-foreground">{t('entries.duplicateHint')}</p>
              <Button
                size="lg"
                type="button"
                className="mt-4 w-full"
                onClick={() => onEdit(recorded)}
              >
                {t('entries.editIt')}
              </Button>
            </>
          )}
        </div>
      ) : (
        <FormField htmlFor="entry-note" label={t('entries.noteLabel')} optional>
          <TextInput
            id="entry-note"
            maxLength={255}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t('entries.notePlaceholder')}
          />
        </FormField>
      )}

      {!recorded && (
        <SaveBar>
          <Button
            type="submit"
            size="lg"
            className="w-full"
            loading={busy}
            disabled={!isOnline}
            aria-describedby={!isOnline ? 'entry-offline-notice' : undefined}
          >
            {t(busy ? 'common.saving' : 'entries.saveEntry')}
          </Button>
          {!isOnline && <OfflineSaveNotice id="entry-offline-notice" />}
        </SaveBar>
      )}
    </form>
  );
}
