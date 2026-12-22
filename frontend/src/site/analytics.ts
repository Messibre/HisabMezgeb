import type { BeforeSendEvent } from '@vercel/analytics';

/** The only addresses that may leave the phone. Anything else is reported as /other. */
const KNOWN_PATHS = new Set([
  '/',
  '/ti',
  '/en',
  '/login',
  '/register',
  '/home',
  '/entries',
  '/debts',
  '/reports',
  '/settings',
]);

/** "/debts/<customer id>" becomes "/debts/[customerId]". */
export function redactPath(pathname: string): string {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (KNOWN_PATHS.has(path)) return path;
  return path.startsWith('/debts/') ? '/debts/[customerId]' : '/other';
}

/** Last check before sending: no customer id, no query string, no hash. */
export function redactEvent(event: BeforeSendEvent): BeforeSendEvent | null {
  try {
    const url = new URL(event.url);
    return { ...event, url: url.origin + redactPath(decodeURIComponent(url.pathname)) };
  } catch {
    return null;
  }
}
