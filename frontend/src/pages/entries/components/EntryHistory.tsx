import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import ChoiceGroup from '@/components/common/ChoiceGroup';
import EmptyState from '@/components/common/EmptyState';
import ErrorState from '@/components/common/ErrorState';
import { LedgerList } from '@/components/common/LedgerList';
import SkeletonRow from '@/components/common/SkeletonRow';
import { useEntryHistory } from '@/hooks/useEntryHistory';
import { addDays, endOfMonth, formatDate, startOfMonth, todayLocal } from '@/lib/date';
import type { EntryItem, EntryType } from '@/lib/entries';
import { toUserError } from '@/lib/errors';
import { CustomRangeSheet } from './CustomRangeSheet';
import { EntryRow } from './EntryRow';

type Period = 'recent' | 'month' | 'custom';

interface EntryHistoryProps {
  type: EntryType;
  personalCategoryIds: ReadonlySet<string>;
  onSelect: (entry: EntryItem) => void;
}

export function EntryHistory({ type, personalCategoryIds, onSelect }: EntryHistoryProps) {
  const { t } = useTranslation();
  const today = todayLocal();
  const [period, setPeriod] = useState<Period>('recent');
  const [custom, setCustom] = useState({ from: addDays(today, -30), to: today });
  const [showRangeSheet, setShowRangeSheet] = useState(false);

  const range =
    period === 'recent'
      ? { from: addDays(today, -13), to: today }
      : period === 'month'
        ? { from: startOfMonth(today), to: endOfMonth(today) }
        : custom;

  const { data, isLoading, isError, error, refetch } = useEntryHistory(type, range.from, range.to);
  const entries = useMemo(
    () =>
      ((data ?? []) as { date: string }[])
        .map((entry) => ({ entryType: type, ...entry }) as EntryItem)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [data, type]
  );

  return (
    <section aria-labelledby="entry-history-title" className="space-y-4">
      <h2 id="entry-history-title" className="text-lg font-bold text-foreground">
        {t('entries.recentEntries')}
      </h2>

      <ChoiceGroup
        layout="wrap"
        ariaLabel={t('entries.filterPeriod')}
        value={period}
        onChange={(next) => (next === 'custom' ? setShowRangeSheet(true) : setPeriod(next))}
        choices={[
          { value: 'recent', label: t('entries.recentDays') },
          { value: 'month', label: t('entries.periodThisMonth') },
          { value: 'custom', label: t('entries.periodCustom') },
        ]}
      />
      {period === 'custom' && (
        <p className="text-sm text-muted-foreground">
          {formatDate(custom.from)} – {formatDate(custom.to)}
        </p>
      )}

      {isLoading ? (
        <div className="space-y-2">
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow />
        </div>
      ) : isError ? (
        <ErrorState message={t(toUserError(error).messageKey)} onRetry={() => void refetch()} />
      ) : entries.length === 0 ? (
        <EmptyState title={t('entries.noEntries')} />
      ) : (
        <LedgerList>
          {entries.map((entry) => (
            <EntryRow
              key={entry.id}
              entry={entry}
              personalCategoryIds={personalCategoryIds}
              onClick={() => onSelect(entry)}
            />
          ))}
        </LedgerList>
      )}

      <CustomRangeSheet
        open={showRangeSheet}
        onOpenChange={setShowRangeSheet}
        initialFrom={custom.from}
        initialTo={custom.to}
        onApply={(from, to) => {
          setCustom({ from, to });
          setPeriod('custom');
        }}
      />
    </section>
  );
}
