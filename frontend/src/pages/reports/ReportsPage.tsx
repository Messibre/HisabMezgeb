import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Download, WifiOff } from 'lucide-react';
import AppHeader from '@/components/common/AppHeader';
import CategoryBreakdownList from '@/components/common/CategoryBreakdownList';
import EmptyState from '@/components/common/EmptyState';
import ErrorState from '@/components/common/ErrorState';
import ExportSheet from '@/components/common/ExportSheet';
import { LedgerList, LedgerRow } from '@/components/common/LedgerList';
import { PeriodPicker } from '@/components/common/PeriodPicker';
import { SkeletonBlock } from '@/components/common/Skeletons';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants';
import { useDebtsPeriodReport } from '@/hooks/useDebtsPeriodReport';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useExpenseBreakdown } from '@/hooks/useExpenseBreakdown';
import { usePeriodInUrl } from '@/hooks/usePeriodInUrl';
import { useReportSummary } from '@/hooks/useReportSummary';
import {
  addDays,
  endOfMonth,
  endOfWeek,
  formatFullDate,
  startOfMonth,
  startOfWeek,
  todayLocal,
} from '@/lib/date';
import { toUserError } from '@/lib/errors';
import { CustomRangeSheet } from '@/pages/entries/components/CustomRangeSheet';
import { ReportSection } from './components/ReportSection';

/** The server refuses to build a document for a longer period. */
const MAX_EXPORT_DAYS = 366;

const PERIODS = ['week', 'today', 'month'] as const;

/** URL: ?period= and the days of a custom range. */
export default function ReportsPage() {
  const { t } = useTranslation();
  useDocumentMeta({ titleKey: 'pages.reports', noindex: true });
  const today = todayLocal();
  const { period, custom, choosePeriod, chooseRange } = usePeriodInUrl(PERIODS);
  const [showRangeSheet, setShowRangeSheet] = useState(false);
  const [showExportSheet, setShowExportSheet] = useState(false);

  const { from, to } = {
    today: { from: today, to: today },
    week: { from: startOfWeek(today), to: endOfWeek(today) },
    month: { from: startOfMonth(today), to: endOfMonth(today) },
    custom,
  }[period];
  const isTooLongToExport = to > addDays(from, MAX_EXPORT_DAYS);

  const summaryQuery = useReportSummary(from, to);
  const debtsQuery = useDebtsPeriodReport(from, to);
  const breakdownQuery = useExpenseBreakdown(from, to);
  const queries = [summaryQuery, debtsQuery, breakdownQuery];
  const failed = queries.find((q) => q.isError);

  const renderReport = () => {
    if (queries.some((q) => q.isLoading)) {
      return (
        <div
          data-testid="reports-skeleton"
          className="space-y-8 lg:grid lg:grid-cols-2 lg:gap-12 lg:space-y-0"
        >
          <SkeletonBlock className="h-52 w-full rounded-xl" />
          <SkeletonBlock className="h-52 w-full rounded-xl" />
        </div>
      );
    }
    if (failed) {
      return (
        <ErrorState
          message={t(toUserError(failed.error).messageKey)}
          onRetry={() => queries.forEach((q) => void q.refetch())}
        />
      );
    }

    const summary = summaryQuery.data;
    const debts = debtsQuery.data;
    const breakdown = breakdownQuery.data;
    if (!summary || !debts || !breakdown) {
      return <EmptyState icon={<WifiOff className="h-7 w-7" />} title={t('home.waitingOnline')} />;
    }

    const isEmpty =
      summary.totalIncome === 0 &&
      summary.totalBusinessExpenses === 0 &&
      summary.totalPersonalDraws === 0 &&
      summary.totalFundingIn === 0 &&
      summary.totalFundingOut === 0 &&
      debts.totalNewlyBorrowed === 0 &&
      debts.totalRepaidInPeriod === 0;

    const debtSection = (
      <ReportSection id="report-debts" title={t('reports.customerDebts')}>
        <LedgerList>
          <LedgerRow
            label={t('reports.newlyBorrowed')}
            amount={debts.totalNewlyBorrowed}
            tone="neutral"
          />
          <LedgerRow label={t('reports.repaid')} amount={debts.totalRepaidInPeriod} />
          <LedgerRow
            label={t('money.owedToYou')}
            hint={t('reports.owedNowHint')}
            amount={summary.totalOwedByCustomers}
            tone="owed"
          />
        </LedgerList>
      </ReportSection>
    );

    if (isEmpty) {
      return (
        <div className="space-y-8 lg:grid lg:grid-cols-2 lg:items-start lg:gap-12 lg:space-y-0">
          <div
            data-testid="reports-empty-notice"
            className="rounded-xl border border-dashed border-outline-variant px-6 py-8 text-center"
          >
            <p className="text-base font-semibold text-foreground">{t('reports.noData')}</p>
            <Button asChild variant="outline" className="mt-5">
              <Link to={ROUTES.ENTRIES}>{t('reports.goRecord')}</Link>
            </Button>
          </div>
          {debtSection}
        </div>
      );
    }

    return (
      <div className="space-y-8 lg:grid lg:grid-cols-2 lg:items-start lg:gap-12 lg:space-y-0">
        <div className="space-y-8">
          <ReportSection id="report-money" title={t('reports.moneyInOut')}>
            <LedgerList className="[&_.money-figures]:text-[min(1.5rem,9vw)]">
              <LedgerRow
                label={t('reports.totalIncome')}
                amount={summary.totalIncome}
                tone="in"
                size="lg"
              />
              <LedgerRow
                label={t('reports.businessExpenses')}
                amount={summary.totalBusinessExpenses}
                tone="out"
                size="lg"
              />
              <LedgerRow
                label={t('reports.personalDraws')}
                amount={summary.totalPersonalDraws}
                tone="neutral"
                size="lg"
              />
            </LedgerList>
          </ReportSection>

          <ReportSection id="report-spending" title={t('reports.expenseBreakdown')}>
            <CategoryBreakdownList
              items={breakdown}
              totalExpenses={summary.totalBusinessExpenses + summary.totalPersonalDraws}
            />
          </ReportSection>
        </div>

        <div className="space-y-8">
          {debtSection}

          {/* Many shops never use it. */}
          {(summary.totalFundingIn > 0 || summary.totalFundingOut > 0) && (
            <ReportSection
              id="report-extra"
              title={t('reports.extraMoney')}
              hint={t('reports.extraMoneyHint')}
            >
              <LedgerList>
                <LedgerRow
                  label={t('reports.fundingIn')}
                  amount={summary.totalFundingIn}
                  tone="in"
                />
                <LedgerRow
                  label={t('reports.fundingOut')}
                  amount={summary.totalFundingOut}
                  tone="out"
                />
              </LedgerList>
            </ReportSection>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <AppHeader
        title={t('reports.title')}
        // Large text moves the button under the title instead of squeezing both.
        className="[&>div]:flex-wrap [&>div>div]:basis-auto lg:[&>div]:mx-0 lg:[&>div]:max-w-6xl"
        rightAction={
          <Button
            type="button"
            variant="outline"
            disabled={isTooLongToExport}
            aria-describedby={isTooLongToExport ? 'export-too-long' : undefined}
            onClick={() => setShowExportSheet(true)}
          >
            <Download aria-hidden="true" />
            {t('reports.export')}
          </Button>
        }
      />

      {/* With very large text a long amount wraps under its currency instead of being cut. */}
      <div className="mx-auto max-w-xl space-y-6 px-4 pt-2 [&_.money-figures]:max-w-full [&_.money-figures]:flex-wrap lg:mx-0 lg:max-w-6xl lg:px-8">
        <div className="space-y-3 sm:max-lg:[&_[role=radio]]:basis-2/5! lg:max-w-2xl">
          <PeriodPicker
            value={period}
            onChange={(next) => (next === 'custom' ? setShowRangeSheet(true) : choosePeriod(next))}
          />
          <div className="flex flex-wrap items-center justify-between gap-x-4">
            <p role="status" className="text-balance text-sm text-foreground">
              {from === to
                ? formatFullDate(from)
                : t('reports.rangeLine', { from: formatFullDate(from), to: formatFullDate(to) })}
            </p>
            {period === 'custom' && (
              <Button
                type="button"
                variant="ghost"
                className="-ml-5"
                onClick={() => setShowRangeSheet(true)}
              >
                {t('reports.changeDates')}
              </Button>
            )}
          </div>
          {isTooLongToExport && (
            <p id="export-too-long" className="text-sm text-muted-foreground">
              {t('reports.exportTooLong')}
            </p>
          )}
        </div>

        {renderReport()}
      </div>

      <CustomRangeSheet
        open={showRangeSheet}
        onOpenChange={setShowRangeSheet}
        initialFrom={custom.from}
        initialTo={custom.to}
        onApply={chooseRange}
      />
      <ExportSheet
        open={showExportSheet}
        onOpenChange={setShowExportSheet}
        type="report"
        reportParams={{ from, to }}
      />
    </>
  );
}
