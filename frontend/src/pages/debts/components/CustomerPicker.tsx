import { type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import FormField from '@/components/common/FormField';
import { LedgerList } from '@/components/common/LedgerList';
import MoneyText from '@/components/common/MoneyText';
import TextInput from '@/components/common/TextInput';
import { Button } from '@/components/ui/button';
import type { DebtCustomer } from '@/types/api';
import { byDebt, findCustomers, isSameName, needsAnswer, type CustomerChoice } from '../debts';

const MAX_MATCHES = 4;
const rowClass =
  'flex min-h-14 w-full flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5 text-left transition-colors duration-150 hover:bg-muted focus-visible:outline-offset-[-3px]';

interface CustomerPickerProps {
  value: CustomerChoice;
  onChange: (choice: CustomerChoice) => void;
  customers: readonly DebtCustomer[];
  error?: string;
  inputRef: RefObject<HTMLInputElement | null>;
}

/** One field for both cases: pick the person if he is already there, otherwise the name is new. */
export function CustomerPicker({
  value,
  onChange,
  customers,
  error,
  inputRef,
}: CustomerPickerProps) {
  const { t } = useTranslation();

  if (value.kind === 'someone') {
    const balance = customers.find((c) => c.id === value.id)?.balance ?? 0;
    return (
      <div>
        <span className="mb-1.5 block text-sm font-semibold text-foreground">
          {t('debts.customerName')}
        </span>
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border-[1.5px] border-primary bg-primary-container py-2 pl-4 pr-2">
          <div className="min-w-0 flex-1 basis-32">
            <p className="break-words text-base font-bold text-on-primary-container">
              {value.name}
            </p>
            {balance > 0 && (
              <p className="flex flex-wrap items-baseline gap-x-2 text-sm text-on-primary-container">
                {t('debts.owesNow')} <MoneyText amount={balance} size="sm" />
              </p>
            )}
          </div>
          <Button
            type="button"
            variant="ghost"
            onClick={() => onChange({ kind: 'typing', name: '' })}
          >
            {t('debts.changeCustomer')}
          </Button>
        </div>
      </div>
    );
  }

  const name = value.name.trim();
  const isTyping = value.kind === 'typing';
  const nameExists = needsAnswer(value, customers);
  const matches =
    isTyping && name
      ? findCustomers(customers, name)
          .sort(
            (a, b) =>
              Number(isSameName(b.name, name)) - Number(isSameName(a.name, name)) || byDebt(a, b)
          )
          .slice(0, MAX_MATCHES)
      : [];

  return (
    <div className="space-y-2">
      <FormField htmlFor="borrow-customer" label={t('debts.customerName')} error={error}>
        <TextInput
          ref={inputRef}
          id="borrow-customer"
          autoComplete="off"
          maxLength={100}
          value={value.name}
          hasError={!!error}
          aria-describedby={error ? 'borrow-customer-error' : 'borrow-customer-status'}
          onChange={(e) => onChange({ kind: 'typing', name: e.target.value })}
          placeholder={t('debts.namePlaceholder')}
        />
      </FormField>

      {matches.length > 0 && (
        <>
          <p className="text-sm text-muted-foreground">{t('debts.matchHint')}</p>
          <LedgerList>
            {matches.map((c) => (
              <button
                key={c.id}
                type="button"
                className={rowClass}
                onClick={() => onChange({ kind: 'someone', id: c.id, name: c.name })}
              >
                <span className="min-w-0 flex-1 basis-32">
                  <span className="block break-words text-base font-semibold text-foreground">
                    {c.name}
                  </span>
                  {c.note && (
                    <span className="block break-words text-sm text-muted-foreground line-clamp-1">
                      {c.note}
                    </span>
                  )}
                </span>
                <span className="ml-auto text-right">
                  {c.balance > 0 && <MoneyText amount={c.balance} tone="owed" size="sm" />}
                  <span className="block text-sm font-semibold text-primary underline underline-offset-4">
                    {t('debts.choose')}
                  </span>
                </span>
              </button>
            ))}
            {nameExists && (
              <button
                type="button"
                className={`${rowClass} text-sm font-semibold text-foreground`}
                onClick={() => onChange({ kind: 'namesake', name })}
              >
                {t('debts.otherPerson')}
              </button>
            )}
          </LedgerList>
        </>
      )}

      <p id="borrow-customer-status" role="status" className="text-sm text-foreground">
        {name && !nameExists && t('debts.willAddNew', { name })}
      </p>
    </div>
  );
}
