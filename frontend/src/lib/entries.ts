import type { TFunction } from 'i18next';
import type { MoneyTone } from '@/lib/money';
import { categoryLabel, fundingTypeLabel } from '@/lib/categories';
import type { ExpenseWithCategory, FundingEntry, IncomeEntry } from '@/types/api';

export type EntryType = 'income' | 'expense' | 'funding';

export type EntryItem =
  | ({ entryType: 'income' } & IncomeEntry)
  | ({ entryType: 'expense' } & ExpenseWithCategory)
  | ({ entryType: 'funding' } & FundingEntry);

/**
 * Sign and colour of an entry, as written in docs/glossary.md. Family spending is
 * not a shop loss, so it gets no minus. `personalCategoryIds` comes from the
 * category list because an expense carries only its category id.
 */
export function entryTone(entry: EntryItem, personalCategoryIds: ReadonlySet<string>): MoneyTone {
  switch (entry.entryType) {
    case 'income':
      return 'in';
    case 'expense':
      return personalCategoryIds.has(entry.categoryId) ? 'neutral' : 'out';
    case 'funding':
      return entry.type === 'borrowed_repaid' ? 'out' : 'in';
  }
}

/** The category or kind of an entry in his language; empty for income, which has only one kind. */
export function entryKindLabel(entry: EntryItem, t: TFunction): string {
  if (entry.entryType === 'expense') return categoryLabel(entry.categoryName, t);
  if (entry.entryType === 'funding') return fundingTypeLabel(entry.type, t);
  return '';
}

/**
 * Reads a typed amount. "2500." and ".5" are finished numbers to a person, so they count.
 * Returns null when it is not an amount the server accepts.
 */
export function parseTypedAmount(raw: string): number | null {
  const text = raw.replace(/\.$/, '').replace(/^\./, '0.');
  return /^\d{1,8}(\.\d{1,2})?$/.test(text) ? Number(text) : null;
}

/** A saved amount as he would type it: 1000.30, not 1000.3. */
export const amountText = (amount: number): string =>
  Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
