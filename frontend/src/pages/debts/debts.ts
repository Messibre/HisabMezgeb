import type { DebtCustomer } from '@/types/api';

/**
 * Ge'ez letters that sound the same are typed either way (ፀሐይ or ጸሀይ), so both
 * must find the same person. Each family is eight code points in the same vowel order.
 */
const SAME_SOUND: readonly (readonly [from: number, to: number])[] = [
  [0x1210, 0x1200], // ሐ → ሀ
  [0x1280, 0x1200], // ኀ → ሀ
  [0x12b8, 0x1200], // ኸ → ሀ
  [0x1220, 0x1230], // ሠ → ሰ
  [0x12d0, 0x12a0], // ዐ → አ
  [0x1340, 0x1338], // ፀ → ጸ
];

function sameSound(letter: string): string {
  let code = letter.codePointAt(0) ?? 0;
  const family = SAME_SOUND.find(([from]) => code >= from && code < from + 8);
  if (family) code += family[1] - family[0];
  if (code === 0x1203) code = 0x1200; // ሃ → ሀ
  if (code === 0x12a3) code = 0x12a0; // ኣ → አ
  return String.fromCodePoint(code);
}

function searchable(text: string): string {
  return Array.from(text.toLowerCase().trim().replace(/\s+/g, ' '), sameSound).join('');
}

export function isSameName(a: string, b: string): boolean {
  return searchable(a) === searchable(b);
}

/** Finds by any part of the name or note; a phone number matches with or without spaces. */
export function findCustomers(customers: readonly DebtCustomer[], typed: string): DebtCustomer[] {
  const query = searchable(typed);
  const digits = query.replace(/ /g, '');
  const isNumber = /^\+?\d+$/.test(digits);
  return customers.filter((c) => {
    const text = searchable(`${c.name} ${c.note ?? ''}`);
    return text.includes(query) || (isNumber && text.replace(/ /g, '').includes(digits));
  });
}

/** Whoever owes most comes first; people who have paid everything come last. */
export function byDebt(a: DebtCustomer, b: DebtCustomer): number {
  return b.balance - a.balance || a.name.localeCompare(b.name);
}

/**
 * typing    a name is being written; nobody is chosen yet
 * someone   a person already in the list
 * namesake  he said this is another person with a name that is already in the list
 */
export type CustomerChoice =
  | { kind: 'typing'; name: string }
  | { kind: 'someone'; id: string; name: string }
  | { kind: 'namesake'; name: string };

/** A typed name that is already in the list needs an answer first, or he gets the same person twice. */
export function needsAnswer(choice: CustomerChoice, customers: readonly DebtCustomer[]): boolean {
  return choice.kind === 'typing' && customers.some((c) => isSameName(c.name, choice.name));
}

/** Compares money in whole cents, so 0.30 stays 0.30. */
export const cents = (amount: number): number => Math.round(amount * 100);
