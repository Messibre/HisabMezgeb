import { isValidPhone, normalizePhone } from '@/lib/validation';

/**
 * For a new account only: an Ethiopian number needs all its digits. A number that is
 * one digit short would be accepted by the server and he could never log in again.
 */
export function isCompletePhone(phone: string): boolean {
  if (!isValidPhone(phone)) return false;
  const normalized = normalizePhone(phone);
  return !normalized.startsWith('+251') || /^\+251\d{9}$/.test(normalized);
}

/** "+251911223344" as people write it: "0911 22 33 44". Other numbers stay as they are. */
export function displayPhone(phone: string): string {
  return phone.replace(/^\+251(\d{3})(\d{2})(\d{2})(\d{2})$/, '0$1 $2 $3 $4');
}
