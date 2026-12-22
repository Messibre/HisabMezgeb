import type { TFunction } from 'i18next';
import { toUserError } from './errors';

/** What the red message says when a save did not go through. */
export interface SaveFailure {
  /** Replaces "… not saved" when that would claim too much. */
  title?: string;
  message: string;
}

const statusOf = (err: unknown) =>
  (err as { response?: { status?: number } } | undefined)?.response?.status;

/** The request left the phone but no answer came back, so it may have been saved. */
export function isUnsure(err: unknown): boolean {
  const status = statusOf(err);
  return status === undefined || status === 408 || status >= 502;
}

export const unsureFailure = (t: TFunction): SaveFailure => ({
  title: t('save.unsure'),
  message: t('save.unsureHint'),
});

export const saveFailure = (err: unknown, t: TFunction): SaveFailure =>
  isUnsure(err) ? unsureFailure(t) : { message: t(toUserError(err).messageKey) };

/** An id for a new record. Sending the same one again never writes the record twice. */
export function newRecordId(): string {
  if (crypto.randomUUID) return crypto.randomUUID();
  // Chrome before version 92.
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const hex = Array.from(b, (n) => n.toString(16).padStart(2, '0')).join('');
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
}

/**
 * The id to keep after a failed save. While it is not empty nobody knows whether the
 * record exists: the form stays as it was sent and only that same save can be repeated.
 */
export function unsureIdAfter(err: unknown, id: string, wasUnsure: boolean): string {
  if (isUnsure(err)) return id;
  const refused = [400, 404, 422].includes(statusOf(err) ?? 0);
  return wasUnsure && !refused ? id : '';
}
