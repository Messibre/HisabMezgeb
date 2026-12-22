import type { CSSProperties } from 'react';
import MoneyText, { type MoneyTone } from '@/components/common/MoneyText';
import { formatMoney } from '@/lib/money';

interface FittedMoneyProps {
  amount: number | null;
  tone?: MoneyTone;
  /** `page` is the one biggest figure on the screen, `row` is one line of a list. */
  size?: 'page' | 'row';
  className?: string;
}

/**
 * Money that never leaves its card: 12,345,678.50 stays whole at 360px and with very
 * large text. It shrinks to stay on one line, and when that would get too small the
 * currency moves to a line of its own. Needs an `@container` around it.
 */
export function FittedMoney({
  amount,
  tone = 'owed',
  size = 'row',
  className = '',
}: FittedMoneyProps) {
  const text = formatMoney(amount);
  const digits = text.length * 0.62 - text.replace(/\d/g, '').length * 0.32;
  const fit = {
    '--most': size === 'page' ? '2.25rem' : '1.25rem',
    '--one-line': `${(100 / (digits + 2)).toFixed(1)}cqw`,
    '--digits-only': `${(100 / digits).toFixed(1)}cqw`,
  } as CSSProperties;

  return (
    <span style={fit} className={`max-w-full ${className}`}>
      <MoneyText
        amount={amount}
        tone={tone}
        size="lg"
        className="flex-wrap text-[length:min(var(--most),max(var(--one-line),min(1.25rem,var(--digits-only))))]!"
      />
    </span>
  );
}
