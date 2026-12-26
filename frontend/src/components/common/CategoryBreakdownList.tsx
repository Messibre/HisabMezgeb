import { useTranslation } from 'react-i18next';
import type { ExpenseBreakdownItem } from '@/types/api';
import { categoryLabel } from '@/lib/categories';
import { LedgerList } from './LedgerList';
import MoneyText from './MoneyText';

interface CategoryBreakdownListProps {
  items: ExpenseBreakdownItem[];
  totalExpenses?: number;
}

/** Where the spending went, largest first. The bar repeats the percentage, which is always written. */
export default function CategoryBreakdownList({
  items,
  totalExpenses,
}: CategoryBreakdownListProps) {
  const { t } = useTranslation();

  const spent = items.filter((item) => item.total > 0).sort((a, b) => b.total - a.total);
  const total = totalExpenses || spent.reduce((sum, item) => sum + item.total, 0);

  if (spent.length === 0) {
    return (
      <LedgerList>
        <p className="px-4 py-4 text-sm text-muted-foreground">{t('reports.noExpenseBreakdown')}</p>
      </LedgerList>
    );
  }

  return (
    <LedgerList>
      {spent.map((item) => {
        const share = (item.total / total) * 100;
        const isPersonal = item.group === 'personal';

        return (
          <div
            key={item.categoryId}
            className="px-4 py-3.5"
            data-testid={`category-breakdown-${item.categoryId}`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
              <span className="min-w-0 text-sm text-foreground">
                {categoryLabel(item.categoryName, t)}
              </span>
              <MoneyText
                amount={item.total}
                tone={isPersonal ? 'neutral' : 'out'}
                showSign
                className="ml-auto"
              />
            </div>
            <div className="flex flex-wrap justify-between gap-x-4 text-sm text-muted-foreground">
              <span>{t(isPersonal ? 'reports.groupPersonal' : 'reports.groupBusiness')}</span>
              {spent.length > 1 && (
                <span className="ml-auto">{share < 1 ? '<1' : Math.round(share)}%</span>
              )}
            </div>
            {/* One bar alone compares nothing. */}
            {spent.length > 1 && (
              <div
                aria-hidden="true"
                className="mt-2 h-2 overflow-hidden rounded-full bg-surface-container-high"
              >
                <div
                  className={`h-full rounded-full ${isPersonal ? 'bg-money-neutral' : 'bg-money-out'}`}
                  style={{ width: `${share}%` }}
                />
              </div>
            )}
          </div>
        );
      })}
    </LedgerList>
  );
}
