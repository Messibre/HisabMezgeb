import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { WifiOff } from 'lucide-react';
import EmptyState from '@/components/common/EmptyState';
import ErrorState from '@/components/common/ErrorState';
import MoneyText from '@/components/common/MoneyText';
import { SkeletonBlock } from '@/components/common/SkeletonRow';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants';
import { useTodayIncome } from '@/hooks/useTodayIncome';
import { toUserError } from '@/lib/errors';

/** The one thing he opens the app for: today's income, still to record or already there. */
export function TodayIncome({ today }: { today: string }) {
  const { t } = useTranslation();
  const { data: income, isLoading, isError, error, refetch } = useTodayIncome();

  if (isLoading) {
    return (
      <div data-testid="today-income-skeleton">
        <SkeletonBlock className="h-44 w-full rounded-xl" />
      </div>
    );
  }
  // Opened without a connection: unknown is not the same as "nothing there".
  if (isError || income === undefined) {
    return (
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-foreground">{t('home.todayIncome')}</h2>
        {isError ? (
          <ErrorState message={t(toUserError(error).messageKey)} onRetry={() => void refetch()} />
        ) : (
          <EmptyState icon={<WifiOff className="h-7 w-7" />} title={t('home.waitingOnline')} />
        )}
      </section>
    );
  }

  return (
    <section
      aria-labelledby="today-income-title"
      className="rounded-xl border border-border bg-card p-4 lg:p-6 xl:p-8"
    >
      {income ? (
        <>
          <h2 id="today-income-title" className="text-base font-semibold text-foreground">
            {t('home.todayIncome')}
          </h2>
          <MoneyText
            amount={income.amount}
            tone="in"
            size="xl"
            showSign
            className="mt-1 text-[min(2.75rem,11vw)]! lg:text-4xl! xl:text-5xl!"
          />
          {income.note && <p className="mt-1 text-sm text-muted-foreground">{income.note}</p>}
          <Button asChild variant="outline" size="lg" className="mt-4 w-full">
            <Link to={`${ROUTES.ENTRIES}?type=income&date=${today}&edit=${income.id}`}>
              {t('home.edit')}
            </Link>
          </Button>
        </>
      ) : (
        <>
          <h2
            id="today-income-title"
            className="text-[min(1.25rem,7.5vw)] font-semibold text-foreground lg:text-xl"
          >
            {t('home.todayIncomeNotEntered')}
          </h2>
          <Button asChild size="lg" className="mt-5 w-full">
            <Link to={`${ROUTES.ENTRIES}?type=income`} state={{ focusAmount: true }}>
              {t('home.addTodayIncome')}
            </Link>
          </Button>
        </>
      )}
    </section>
  );
}
