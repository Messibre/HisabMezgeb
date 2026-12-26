import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { LedgerList } from './LedgerList';

/** Two weeks of daily records stay whole; a month or a year does not fill the page. */
const FIRST_ROWS = 14;

/** Ruled rows, newest first. The older ones wait behind one button that says how many there are. */
export default function LongLedgerList<T>({
  items,
  renderRow,
}: {
  items: readonly T[];
  renderRow: (item: T) => ReactNode;
}) {
  const { t } = useTranslation();
  const [showsAll, setShowsAll] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const isCut = !showsAll && items.length > FIRST_ROWS;

  // The button is gone now: the keyboard goes on at the first row it revealed.
  useEffect(() => {
    if (showsAll) listRef.current?.querySelectorAll('button')[FIRST_ROWS]?.focus();
  }, [showsAll]);

  return (
    <div ref={listRef}>
      <LedgerList>
        {(isCut ? items.slice(0, FIRST_ROWS) : items).map(renderRow)}
        {isCut && (
          <button
            type="button"
            onClick={() => setShowsAll(true)}
            className="min-h-14 w-full px-4 py-3 text-sm font-semibold text-primary transition-colors duration-150 hover:bg-muted focus-visible:outline-offset-[-3px]"
          >
            {t('common.showAll', { total: items.length })}
          </button>
        )}
      </LedgerList>
    </div>
  );
}
