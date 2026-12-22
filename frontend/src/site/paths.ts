import type { AppLanguage } from '@/lib/language';

/** The public pages. The language of the page is its address, never a saved choice. */
export const LANDING_PATHS: Record<AppLanguage, string> = { am: '/', ti: '/ti', en: '/en' };
