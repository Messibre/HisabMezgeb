import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import DebtCustomerDetailPage from './DebtCustomerDetailPage';
import DebtsListPage from './DebtsListPage';

/**
 * Phones: /debts is the list and /debts/:id one customer, as separate pages.
 * 1024px and up: the list stays in view on the left, scrolling by itself, and the
 * customer opens on the right.
 */
export default function DebtsLayout() {
  const { t } = useTranslation();
  const { customerId } = useParams<{ customerId: string }>();
  const isDesktop = useMediaQuery('(min-width: 64rem)');

  if (!isDesktop) return customerId ? <DebtCustomerDetailPage /> : <DebtsListPage />;

  return (
    <div className="-mb-12 grid min-h-dvh grid-cols-[minmax(min(22rem,45%),2fr)_minmax(0,3fr)]">
      <div className="sticky top-0 h-dvh overflow-y-auto border-r border-border pb-12">
        <DebtsListPage />
      </div>
      {customerId ? (
        <div className="min-w-0 pb-12">
          <DebtCustomerDetailPage key={customerId} isBesideList />
        </div>
      ) : (
        <div className="flex h-dvh flex-col items-center justify-center p-10 text-center">
          <p className="max-w-sm text-lg font-bold text-foreground">{t('debts.selectCustomer')}</p>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            {t('debts.selectCustomerHint')}
          </p>
        </div>
      )}
    </div>
  );
}
