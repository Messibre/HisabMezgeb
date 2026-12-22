import MoneyText, { type MoneyTone, type MoneySize } from './MoneyText';

export interface StatCardProps {
  label: string;
  /** null means unknown (failed or not loaded) and shows a dash. */
  amount: string | number | null | undefined;
  tone?: MoneyTone;
  size?: MoneySize;
  accentBarColor?: string;
  className?: string;
}

/** One figure on its own. For several related figures use a LedgerList instead of a grid of cards. */
export default function StatCard({
  label,
  amount,
  tone = 'default',
  size = 'xl',
  accentBarColor,
  className = '',
}: StatCardProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-border bg-card p-5 ${className}`}
    >
      {accentBarColor && (
        <span
          data-testid="stat-accent-bar"
          className="absolute inset-y-0 left-0 w-1"
          style={{ backgroundColor: accentBarColor }}
          aria-hidden="true"
        />
      )}
      <span className="block min-w-0 break-words text-sm font-medium text-on-surface-variant line-clamp-2">
        {label}
      </span>
      <MoneyText
        amount={amount}
        tone={tone}
        size={size}
        showSign={tone === 'in' || tone === 'out'}
        className="mt-1"
      />
    </div>
  );
}
