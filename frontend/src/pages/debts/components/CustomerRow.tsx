import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Check, ChevronRight } from 'lucide-react';
import { buildDebtCustomerDetailPath } from '@/constants';
import type { DebtCustomer } from '@/types/api';
import { FittedMoney } from './FittedMoney';

interface CustomerRowProps {
  customer: DebtCustomer;
  /** Open in the pane beside the list (PC). */
  isSelected?: boolean;
}

/** One line of the list: who, and what they owe. The whole line opens the customer. */
export function CustomerRow({ customer, isSelected = false }: CustomerRowProps) {
  const { t } = useTranslation();

  return (
    <Link
      to={buildDebtCustomerDetailPath(customer.id)}
      aria-current={isSelected ? 'page' : undefined}
      className={`flex min-h-16 items-center gap-2 py-3 pl-4 pr-2 transition-colors duration-150 focus-visible:outline-offset-[-3px] ${
        isSelected ? 'bg-primary-container' : 'hover:bg-muted'
      }`}
    >
      <span className="@container flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <span className="min-w-0 flex-1 basis-32">
          <h3
            className={`break-words text-base text-foreground ${isSelected ? 'font-bold' : 'font-semibold'}`}
          >
            {customer.name}
          </h3>
          {customer.note && (
            <span className="block break-words text-sm text-muted-foreground line-clamp-2">
              {customer.note}
            </span>
          )}
        </span>
        {customer.balance > 0 ? (
          <FittedMoney amount={customer.balance} className="ml-auto text-right" />
        ) : (
          <span className="ml-auto flex items-center gap-1.5 text-sm font-semibold text-money-in">
            <Check className="h-5 w-5 shrink-0" aria-hidden="true" />
            {t('debts.settled')}
          </span>
        )}
      </span>
      <ChevronRight
        className={`h-5 w-5 shrink-0 ${isSelected ? 'text-primary' : 'text-outline'}`}
        aria-hidden="true"
      />
    </Link>
  );
}
