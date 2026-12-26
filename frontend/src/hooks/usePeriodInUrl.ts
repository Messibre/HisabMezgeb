import { useSearchParams } from 'react-router-dom';
import { addDays, isFutureDate, todayLocal } from '@/lib/date';

const isDay = (value: string | null): value is string =>
  value !== null &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value)) &&
  !isFutureDate(value);

/**
 * The chosen period lives in the address, so a reload or the Back button shows the same
 * figures again: ?period=month, or ?period=custom&from=2026-01-01&to=2026-01-31.
 * Anything unreadable means the first period in the list.
 */
export function usePeriodInUrl<T extends string>(periods: readonly [T, ...T[]]) {
  const [params, setParams] = useSearchParams();
  const today = todayLocal();
  const from = params.get('from');
  const to = params.get('to');
  const hasRange = isDay(from) && isDay(to) && from <= to;
  const wanted = params.get('period');

  const period: T | 'custom' =
    wanted === 'custom' && hasRange ? 'custom' : (periods.find((p) => p === wanted) ?? periods[0]);

  const write = (next: Record<string, string>) =>
    setParams(
      (prev) => {
        for (const key of ['period', 'from', 'to']) prev.delete(key);
        for (const [key, value] of Object.entries(next)) prev.set(key, value);
        return prev;
      },
      { replace: true, preventScrollReset: true }
    );

  return {
    period,
    custom: hasRange ? { from, to } : { from: addDays(today, -30), to: today },
    choosePeriod: (next: T) => write({ period: next }),
    chooseRange: (nextFrom: string, nextTo: string) =>
      write({ period: 'custom', from: nextFrom, to: nextTo }),
  };
}
