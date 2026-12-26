import { LedgerList } from './LedgerList';

/** The shape of a loading ledger: the same ruled rows, words on the left and money on the right. */
export function SkeletonList({ rows = 5 }: { rows?: number }) {
  return (
    <div aria-hidden="true" data-testid="skeleton-list" className="motion-safe:animate-pulse">
      <LedgerList>
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex min-h-19 items-center justify-between gap-4 px-4 py-3">
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/2 rounded-md bg-surface-container-high" />
              <div className="h-4 w-1/3 rounded-md bg-surface-container-high" />
            </div>
            <div className="h-5 w-20 rounded-md bg-surface-container-high" />
          </div>
        ))}
      </LedgerList>
    </div>
  );
}

export function SkeletonBlock({ className = 'h-16 w-full rounded-xl' }: { className?: string }) {
  return (
    <div
      className={`bg-surface-container-high motion-safe:animate-pulse ${className}`}
      aria-hidden="true"
    />
  );
}
