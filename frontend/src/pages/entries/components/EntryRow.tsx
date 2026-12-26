import { useTranslation } from 'react-i18next';
import MoneyText from '@/components/common/MoneyText';
import { formatDate } from '@/lib/date';
import { entryKindLabel, entryTone, type EntryItem } from '@/lib/entries';
import { useSaveFeedbackStore } from '@/store/saveFeedback.store';

interface EntryRowProps {
  entry: EntryItem;
  personalCategoryIds: ReadonlySet<string>;
  onClick: () => void;
}

/** One line of the ledger: the day, what it was, and the amount. The whole line opens it. */
export function EntryRow({ entry, personalCategoryIds, onClick }: EntryRowProps) {
  const { t } = useTranslation();
  const isHighlighted = useSaveFeedbackStore((st) => st.highlightId === entry.id);
  const kind = entryKindLabel(entry, t);

  return (
    <button
      type="button"
      onClick={onClick}
      data-highlighted={isHighlighted || undefined}
      className={`flex min-h-16 w-full flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 text-left transition-colors duration-150 hover:bg-muted focus-visible:outline-offset-[-3px] ${
        isHighlighted ? 'bg-primary-container' : ''
      }`}
    >
      <span className="min-w-0 flex-1 basis-32">
        <span className="block text-sm font-semibold text-foreground">
          {formatDate(entry.date)}
        </span>
        {kind && <span className="block break-words text-sm text-foreground">{kind}</span>}
        {entry.note && (
          <span className="block break-words text-sm text-muted-foreground">{entry.note}</span>
        )}
      </span>
      <span className="ml-auto text-right">
        <MoneyText
          amount={entry.amount}
          tone={entryTone(entry, personalCategoryIds)}
          showSign
          size="md"
        />
        <span className="block text-xs font-semibold text-primary underline underline-offset-4">
          {t('common.edit')}
        </span>
      </span>
    </button>
  );
}
