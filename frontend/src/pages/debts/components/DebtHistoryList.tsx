import { useTranslation } from 'react-i18next';
import EmptyState from '@/components/common/EmptyState';
import LongLedgerList from '@/components/common/LongLedgerList';
import { formatDate } from '@/lib/date';
import { useSaveFeedbackStore } from '@/store/saveFeedback.store';
import type { DebtHistoryItem } from '@/types/api';
import { FittedMoney } from './FittedMoney';

interface DebtHistoryListProps {
  /** Newest first. */
  history: DebtHistoryItem[];
  onSelectRecord: (record: DebtHistoryItem) => void;
}

/**
 * Debts and payments are not income or shop expense, so they carry no plus or minus.
 * The word says which it is; the colour only repeats it.
 */
export function DebtHistoryList({ history, onSelectRecord }: DebtHistoryListProps) {
  const { t } = useTranslation();
  const highlightId = useSaveFeedbackStore((st) => st.highlightId);

  if (history.length === 0) return <EmptyState title={t('debts.noActivity')} />;

  return (
    <LongLedgerList
      items={history}
      renderRow={(item) => {
        const isDebt = item.kind === 'borrow';
        const isHighlighted = highlightId === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectRecord(item)}
            data-highlighted={isHighlighted || undefined}
            className={`@container flex min-h-16 w-full flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 text-left transition-colors duration-150 hover:bg-muted focus-visible:outline-offset-[-3px] ${
              isHighlighted ? 'bg-primary-container' : ''
            }`}
          >
            <span className="min-w-0 flex-1 basis-32">
              <span
                className={`block text-sm font-bold ${isDebt ? 'text-foreground' : 'text-money-in'}`}
              >
                {t(isDebt ? 'debts.borrowed' : 'debts.paid')}
              </span>
              {item.itemsDescription && (
                <span className="block break-words text-sm text-foreground">
                  {item.itemsDescription}
                </span>
              )}
              <span className="block text-sm text-muted-foreground">{formatDate(item.date)}</span>
            </span>
            <span className="ml-auto max-w-full text-right">
              <FittedMoney
                amount={item.amount}
                tone={isDebt ? 'owed' : 'default'}
                className={isDebt ? '' : '[&>span]:text-money-in!'}
              />
              <span className="block text-xs font-semibold text-primary underline underline-offset-4">
                {t('common.edit')}
              </span>
            </span>
          </button>
        );
      }}
    />
  );
}
