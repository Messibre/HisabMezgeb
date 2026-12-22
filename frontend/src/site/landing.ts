import { inject } from '@vercel/analytics';
import { storeLanguage } from '@/lib/language';
import { redactEvent } from './analytics';

// The app opens in the language the visitor was reading or chose.
document.addEventListener('click', (event) => {
  const link = (event.target as Element).closest<HTMLElement>('a[data-lang]');
  if (link?.dataset.lang) storeLanguage(link.dataset.lang);
});

if (import.meta.env.PROD) inject({ beforeSend: redactEvent });
