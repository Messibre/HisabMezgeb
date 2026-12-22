import { useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus, Search, X } from 'lucide-react';
import AppHeader from '@/components/common/AppHeader';
import EmptyState from '@/components/common/EmptyState';
import ErrorState from '@/components/common/ErrorState';
import FormField from '@/components/common/FormField';
import { LedgerList } from '@/components/common/LedgerList';
import SkeletonRow from '@/components/common/SkeletonRow';
import TextInput from '@/components/common/TextInput';
import { Button } from '@/components/ui/button';
import { buildDebtCustomerDetailPath } from '@/constants';
import { useDebtCustomers } from '@/hooks/useDebtCustomers';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useReportSummary } from '@/hooks/useReportSummary';
import { todayLocal } from '@/lib/date';
import { toUserError } from '@/lib/errors';
import { AddBorrowSheet } from './components/AddBorrowSheet';
import { CustomerRow } from './components/CustomerRow';
import { FittedMoney } from './components/FittedMoney';
import { byDebt, findCustomers } from './debts';

/** URL: ?q= keeps the search, so going back from a customer returns to the same result. */
export default function DebtsListPage() {
  const { t } = useTranslation();
  useDocumentMeta({ titleKey: 'pages.debts', noindex: true });
  const navigate = useNavigate();
  const { customerId: openCustomerId } = useParams<{ customerId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchText, setSearchText] = useState(searchParams.get('q') ?? '');
  /** null while closed; otherwise the name to start with. */
  const [newDebtFor, setNewDebtFor] = useState<string | null>(null);

  const today = todayLocal();
  const { data: summary } = useReportSummary(today, today);
  const { data: customers, isError, error, fetchStatus, refetch } = useDebtCustomers();

  const query = searchText.trim();
  const shown = useMemo(() => {
    const all = customers ?? [];
    return (query ? findCustomers(all, query) : [...all]).sort(byDebt);
  }, [customers, query]);
  const hasNobody = customers?.length === 0;

  const search = (text: string) => {
    setSearchText(text);
    setSearchParams(
      (prev) => {
        if (text.trim()) prev.set('q', text.trim());
        else prev.delete('q');
        return prev;
      },
      { replace: true, preventScrollReset: true }
    );
  };

  const list = () => {
    if (!customers) {
      if (isError) {
        return (
          <ErrorState message={t(toUserError(error).messageKey)} onRetry={() => void refetch()} />
        );
      }
      // Without internet the request waits. Saying "no debts yet" here would be a lie.
      if (fetchStatus === 'paused') return <ErrorState message={t('errors.offline.message')} />;
      return (
        <div className="space-y-2">
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow />
        </div>
      );
    }
    if (hasNobody) {
      return (
        <EmptyState
          title={t('debts.noCustomers')}
          description={t('debts.noCustomersHint')}
          actionLabel={t('debts.addBorrow')}
          onAction={() => setNewDebtFor('')}
        />
      );
    }
    if (shown.length === 0) {
      return (
        <EmptyState
          title={t('debts.noCustomerFound', { text: query })}
          actionLabel={t('debts.addCustomerNamed', { text: query })}
          onAction={() => setNewDebtFor(query)}
        />
      );
    }
    return (
      <LedgerList>
        {shown.map((customer) => (
          <CustomerRow
            key={customer.id}
            customer={customer}
            isSelected={customer.id === openCustomerId}
          />
        ))}
      </LedgerList>
    );
  };

  return (
    <>
      <AppHeader title={t('pages.debts')} headingTag={openCustomerId ? 'h2' : 'h1'} />

      <div className="mx-auto max-w-xl space-y-6 px-4 pt-2 lg:max-w-none lg:px-8">
        {!hasNobody && (
          <>
            <div className="space-y-4">
              <div className="@container rounded-xl border border-border bg-card p-5">
                <p className="text-sm font-medium text-muted-foreground">{t('money.owedToYou')}</p>
                <FittedMoney amount={summary?.totalOwedByCustomers ?? null} size="page" />
              </div>
              <Button
                type="button"
                size="lg"
                // With a customer open beside the list (PC), the main action is over there.
                variant={openCustomerId ? 'outline' : 'default'}
                className="w-full"
                onClick={() => setNewDebtFor('')}
              >
                <Plus aria-hidden="true" />
                {t('debts.addBorrow')}
              </Button>
            </div>

            <div role="search">
              <FormField htmlFor="customer-search" label={t('debts.searchLabel')}>
                <TextInput
                  id="customer-search"
                  type="text"
                  inputMode="search"
                  enterKeyHint="search"
                  autoComplete="off"
                  value={searchText}
                  onChange={(e) => search(e.target.value)}
                  placeholder={t('debts.searchPlaceholder')}
                  leadingIcon={<Search className="h-5 w-5" aria-hidden="true" />}
                  trailingElement={
                    searchText && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={t('debts.clearSearch')}
                        onClick={() => {
                          search('');
                          document.getElementById('customer-search')?.focus();
                        }}
                      >
                        <X aria-hidden="true" />
                      </Button>
                    )
                  }
                />
              </FormField>
            </div>
          </>
        )}

        <section aria-labelledby="customers-title" className="space-y-3">
          <div
            className={
              hasNobody
                ? 'sr-only'
                : 'flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5'
            }
          >
            <h2 id="customers-title" className="text-lg font-bold text-foreground">
              {t('debts.customers')}
            </h2>
            {shown.length > 1 && (
              <p className="text-sm text-muted-foreground">{t('debts.orderHint')}</p>
            )}
          </div>
          {list()}
        </section>
      </div>

      <AddBorrowSheet
        open={newDebtFor !== null}
        onOpenChange={(open) => !open && setNewDebtFor(null)}
        initialName={newDebtFor ?? ''}
        onSaved={(customerId) => navigate(buildDebtCustomerDetailPath(customerId))}
        onEditRecord={(customerId, recordId) =>
          navigate(`${buildDebtCustomerDetailPath(customerId)}?edit=${recordId}`)
        }
      />
    </>
  );
}
