import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronRight, WifiOff } from 'lucide-react';
import EmptyState from '@/components/common/EmptyState';
import ErrorState from '@/components/common/ErrorState';
import { LedgerList, LedgerRow } from '@/components/common/LedgerList';
import MoneyText from '@/components/common/MoneyText';
import { SkeletonBlock } from '@/components/common/SkeletonRow';
import { ROUTES } from '@/constants';
import { useReportSummary } from '@/hooks/useReportSummary';
import { formatFullDate, startOfWeek } from '@/lib/date';
import { toUserError } from '@/lib/errors';

/** What customers owe now, and what this week adds up to. Both come from one summary. */
export function ShopFigures({ today }: { today: string }) {
  const { t } = useTranslation();
  const weekStart = startOfWeek(today);
  const { data: summary, isLoading, isError, error, refetch } = useReportSummary(weekStart, today);

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="shop-figures-skeleton">
        <SkeletonBlock className="h-28 w-full rounded-xl" />
        <SkeletonBlock className="h-56 w-full rounded-xl" />
      </div>
    );
  }
  // Opened without a connection: unknown is not the same as "nothing there".
  if (isError || !summary) {
    return (
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-foreground">{t('home.debtsAndWeek')}</h2>
        {isError ? (
          <ErrorState message={t(toUserError(error).messageKey)} onRetry={() => void refetch()} />
        ) : (
          <EmptyState icon={<WifiOff className="h-7 w-7" />} title={t('home.waitingOnline')} />
        )}
      </section>
    );
  }

  const isWeekEmpty =
    summary.totalIncome === 0 &&
    summary.totalBusinessExpenses === 0 &&
    summary.totalPersonalDraws === 0;

  return (
    <div className="space-y-6">
      <Link
        to={ROUTES.DEBTS}
        className="block rounded-xl border border-border bg-card p-4 transition-colors duration-150 hover:bg-muted lg:p-6"
      >
        <span className="block text-base font-semibold text-foreground">
          {t('money.owedToYou')}
        </span>
        {summary.totalOwedByCustomers === 0 ? (
          <span className="mt-1 block text-sm text-muted-foreground">{t('home.nobodyOwes')}</span>
        ) : (
          <MoneyText
            amount={summary.totalOwedByCustomers}
            tone="owed"
            size="xl"
            className="text-[min(1.75rem,9vw)]! lg:text-3xl!"
          />
        )}
        <span className="mt-1 flex items-center gap-1 text-sm font-semibold text-primary">
          <span className="underline underline-offset-4">
            {t(summary.totalOwedByCustomers === 0 ? 'nav.debts' : 'home.openDebts')}
          </span>
          <ChevronRight className="h-5 w-5 shrink-0" aria-hidden="true" />
        </span>
      </Link>

      <section aria-labelledby="week-title" className="space-y-3">
        <div>
          <h2 id="week-title" className="text-lg font-bold text-foreground">
            {t('home.thisWeek')}
          </h2>
          <p className="text-sm text-muted-foreground">
            {weekStart === today
              ? t('home.weekStartsToday')
              : t('home.weekSince', { date: formatFullDate(weekStart) })}
          </p>
        </div>
        <LedgerList>
          {isWeekEmpty ? (
            <div className="px-4 py-4">
              <p className="text-sm font-medium text-foreground">{t('home.weekEmpty')}</p>
              <p className="text-sm text-muted-foreground">{t('home.weekEmptyHint')}</p>
            </div>
          ) : (
            <>
              <LedgerRow label={t('home.income')} amount={summary.totalIncome} tone="in" />
              <LedgerRow
                label={t('home.shopExpenses')}
                amount={summary.totalBusinessExpenses}
                tone="out"
              />
              <LedgerRow
                label={t('home.familyExpenses')}
                amount={summary.totalPersonalDraws}
                tone="neutral"
              />
            </>
          )}
          <Link
            to={ROUTES.REPORTS}
            className="flex min-h-13 items-center gap-1 px-4 py-3 text-sm font-semibold text-primary transition-colors duration-150 hover:bg-muted focus-visible:outline-offset-[-3px]"
          >
            <span className="underline underline-offset-4">{t('home.openReport')}</span>
            <ChevronRight className="h-5 w-5 shrink-0" aria-hidden="true" />
          </Link>
        </LedgerList>
      </section>
    </div>
  );
}
