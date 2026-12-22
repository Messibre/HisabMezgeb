import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CircleCheck, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AmountInput from '@/components/common/AmountInput';
import ChoiceGroup from '@/components/common/ChoiceGroup';
import DateChoice from '@/components/common/DateChoice';
import DraftNotice from '@/components/common/DraftNotice';
import ErrorState from '@/components/common/ErrorState';
import FormField from '@/components/common/FormField';
import MoneyText from '@/components/common/MoneyText';
import OfflineSaveNotice from '@/components/common/OfflineSaveNotice';
import SaveBar from '@/components/common/SaveBar';
import SaveError from '@/components/common/SaveError';
import { SkeletonBlock } from '@/components/common/SkeletonRow';
import TextInput from '@/components/common/TextInput';
import { useCreateExpense } from '@/hooks/useCreateExpense';
import { useCreateFunding } from '@/hooks/useCreateFunding';
import { useCreateIncome } from '@/hooks/useCreateIncome';
import { useEntryHistory } from '@/hooks/useEntryHistory';
import { useExpenseCategories } from '@/hooks/useExpenseCategories';
import { useUpdateExpense } from '@/hooks/useEntryMutations';
import { useFormDraft } from '@/hooks/useFormDraft';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { useSubmitGuard } from '@/hooks/useSubmitGuard';
import { useUnsavedInput } from '@/hooks/useUnsavedInput';
import { categoryLabel } from '@/lib/categories';
import { formatDate, isFutureDate, todayLocal } from '@/lib/date';
import { entryTone, parseTypedAmount, type EntryItem, type EntryType } from '@/lib/entries';
import { toUserError } from '@/lib/errors';
import { formatMoney } from '@/lib/money';
import { newRecordId, saveFailure, unsureFailure, unsureIdAfter } from '@/lib/save';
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
  /** Not empty while nobody knows whether this extra money was saved. Then only the same can be sent. */
  const [unsureId, setUnsureId] = useState('');
  /** What the day comes to after adding. Kept until it is saved, so a second try adds nothing. */
  const [sum, setSum] = useState<{ added: number; total: number } | null>(null);
  const amountRef = useRef<HTMLInputElement>(null);
  const kindRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (focusAmount) amountRef.current?.focus();
  }, [focusAmount]);

  const createIncome = useCreateIncome();
  const createExpense = useCreateExpense();
  const createFunding = useCreateFunding();
  const categoriesQuery = useExpenseCategories();
  const updateExpense = useUpdateExpense();
  const isOnline = useOnlineStatus();
  const { run, busy } = useSubmitGuard();
  const showSaved = useSaveFeedbackStore((s) => s.showSaved);
  const showFailed = useSaveFeedbackStore((s) => s.showFailed);

  // Unsaved typed fields survive a reload, separately for each tab.
  const draftKey = `entries:${type}`;
  const typedSomething = !!amount || !!note;
  const { wasRestored, forget } = useFormDraft(
    draftKey,
    {
      unsureId,
      amount,
      note,
      categoryId,
      fundingType,
      // The day alone is not worth keeping, but an old amount must come back with its day.
      date: typedSomething && date !== todayLocal() ? date : '',
    },
    (draft) => {
      if (draft.unsureId) setUnsureId(draft.unsureId);
      if (draft.date) onDateChange(draft.date);
      if (draft.fundingType) setFundingType(draft.fundingType as FundingEntry['type']);
      if (draft.amount) setAmount(draft.amount);
      if (draft.note) setNote(draft.note);
      if (draft.categoryId) setCategoryId(draft.categoryId);
    }
  );
  useUnsavedInput(typedSomething);

  const clearFields = () => {
    forget();
    setAmount('');
    setNote('');
    setCategoryId('');
    setFundingType('');
    setUnsureId('');
    setSum(null);
  };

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
    // The keyboard closes and the choices come into view.
    else if (missingKind) kindRef.current?.querySelector<HTMLElement>('[role=radio]')?.focus();
    return error || missingKind ? null : parsed;
  };

  const save = async () => {
    const parsed = validate();
    if (parsed === null) return;
    setRefusedAsDuplicate(false);
    const id = unsureId || newRecordId();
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
          ...(await createFunding.mutateAsync({ ...fields, id, type: fundingType })),
        };
      }
      const categoryName = activeCategories.find((c) => c.id === categoryId)?.name;
      const entry =
        saved.entryType === 'expense' && categoryName ? { ...saved, categoryName } : saved;
      showSaved({
        kind: type,
        date,
        amount: parsed,
        name: categoryName && categoryLabel(categoryName, t),
        recordId: saved.id,
        onFix: () => onEdit(entry),
      });
      clearFields();
    } catch (err: unknown) {
      if ((err as { response?: { status?: number } })?.response?.status === 409) {
        // Another phone recorded it first. Load it so he can open it.
        setRefusedAsDuplicate(true);
        void dayQuery.refetch();
      } else {
        const nextUnsureId = type === 'funding' ? unsureIdAfter(err, id, !!unsureId) : '';
        setUnsureId(nextUnsureId);
        // Extra money explains it right above the button, where the form stays closed.
        if (!nextUnsureId) showFailed({ kind: type, ...saveFailure(err, t) });
      }
    }
  };

  // A second purchase of the same kind on one day: the day keeps one entry, so it grows.
  const added = parseTypedAmount(amount) ?? 0;
  const newTotal =
    type === 'expense' && recorded && added > 0
      ? sum?.added === added
        ? sum.total
        : Math.round((recorded.amount + added) * 100) / 100
      : null;

  const addToRecorded = async () => {
    if (!recorded || newTotal === null) return;
    setSum({ added, total: newTotal });
    try {
      await updateExpense.mutateAsync({ id: recorded.id, payload: { amount: newTotal } });
      const entry = { ...recorded, amount: newTotal } as EntryItem;
      showSaved({
        kind: type,
        action: 'updated',
        date,
        amount: newTotal,
        name: entry.entryType === 'expense' ? categoryLabel(entry.categoryName, t) : undefined,
        recordId: recorded.id,
        onFix: () => onEdit(entry),
      });
      clearFields();
    } catch (err: unknown) {
      showFailed({ kind: type, ...saveFailure(err, t) });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Offline, nothing can be saved: never pretend it was.
    if (!isOnline) return;
    if (!recorded) void run(save);
    else if (newTotal !== null) void run(addToRecorded);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {wasRestored && (typedSomething || !!unsureId) && (
        <DraftNotice
          onStartFresh={() => {
            clearFields();
            onDateChange(todayLocal());
            amountRef.current?.focus();
          }}
        />
      )}

      <fieldset disabled={!!unsureId} className="min-w-0 space-y-6">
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
            <div className="space-y-4" ref={kindRef}>
              <p className="text-base font-bold text-foreground">{t('entries.whatFor')}</p>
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
          <div ref={kindRef}>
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
          </div>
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
                  className="mt-2 max-w-full flex-wrap justify-center"
                />
                {recorded.note && (
                  <p className="mt-1 text-sm text-muted-foreground">{recorded.note}</p>
                )}
                {newTotal === null ? (
                  <p className="mt-3 text-sm text-muted-foreground">{t('entries.duplicateHint')}</p>
                ) : (
                  <>
                    <p className="mt-3 text-sm text-foreground">
                      {t('entries.addHint', {
                        amount: formatMoney(added),
                        total: formatMoney(newTotal),
                      })}
                    </p>
                    <Button
                      size="lg"
                      type="submit"
                      className="mt-4 w-full"
                      loading={busy}
                      disabled={!isOnline}
                      aria-describedby={!isOnline ? 'entry-offline-notice' : undefined}
                    >
                      {!busy && <Plus aria-hidden="true" />}
                      {t(busy ? 'common.saving' : 'entries.addIt')}
                    </Button>
                    {!isOnline && <OfflineSaveNotice id="entry-offline-notice" />}
                  </>
                )}
                <Button
                  size="lg"
                  type="button"
                  variant="outline"
                  className="mt-3 w-full"
                  disabled={busy}
                  onClick={() => onEdit(recorded)}
                >
                  {t('entries.changeRecorded')}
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
      </fieldset>

      {!recorded && (
        <SaveBar>
          <SaveError kind={type} failure={unsureId ? unsureFailure(t) : null} />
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
