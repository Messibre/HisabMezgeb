import type { ReactNode } from 'react';
import MoneyText, { type MoneyTone, type MoneySize } from './MoneyText';

/** One sheet of paper with ruled lines: related figures and records live in rows, not in separate cards. */
export function LedgerList({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`divide-y divide-border overflow-hidden rounded-xl border border-border bg-card ${className}`}
    >
      {children}
    </div>
  );
}

export interface LedgerRowProps {
  label: ReactNode;
  hint?: ReactNode;
  amount: string | number | null | undefined;
  tone?: MoneyTone;
  size?: MoneySize;
}

/** Words on the left, money on the right. Wraps under each other when the text is large. */
export function LedgerRow({ label, hint, amount, tone = 'default', size = 'md' }: LedgerRowProps) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 px-4 py-3.5">
      <div className="min-w-0">
        <div className="text-sm font-medium text-foreground">{label}</div>
        {hint && <div className="text-xs text-muted-foreground">{hint}</div>}
      </div>
      <MoneyText
        amount={amount}
        tone={tone}
        size={size}
        showSign
        className="ml-auto max-w-full flex-wrap justify-end"
      />
    </div>
  );
}
