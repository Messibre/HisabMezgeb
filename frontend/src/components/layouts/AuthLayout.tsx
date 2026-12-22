import { Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BarChart3, NotebookPen, ShieldCheck, Users } from 'lucide-react';
import BrandMark from '@/components/common/BrandMark';
import LanguageSwitcher from '@/components/common/LanguageSwitcher';
import '@/pages/auth/authNotice.store';

const PAGES_OF_THE_BOOK = [
  { icon: NotebookPen, key: 'entries' },
  { icon: Users, key: 'debts' },
  { icon: BarChart3, key: 'reports' },
  { icon: ShieldCheck, key: 'safe' },
] as const;

/** Phone: one column. PC: the form on the left, what the book is for on the right. */
export default function AuthLayout() {
  const { t } = useTranslation();
  return (
    <div className="min-h-dvh bg-background lg:grid lg:grid-cols-2">
      <div className="flex min-w-0 flex-col">
        <header className="mx-auto flex w-full max-w-md flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 pt-4 lg:max-w-none lg:px-10 lg:pt-8">
          <BrandMark />
          <LanguageSwitcher />
        </header>

        <main
          id="main"
          tabIndex={-1}
          className="mx-auto w-full max-w-md flex-1 px-4 pb-10 pt-6 focus:outline-none lg:flex lg:flex-col lg:justify-center lg:py-10"
        >
          <Outlet />
        </main>
      </div>

      <aside
        aria-labelledby="auth-book-title"
        className="my-4 mr-4 hidden items-center justify-center rounded-3xl bg-primary-container px-8 py-10 lg:flex xl:px-10"
      >
        <div className="w-full max-w-lg">
          <h2
            id="auth-book-title"
            className="mb-6 text-2xl font-bold text-on-primary-container xl:text-3xl"
          >
            {t('auth.book.title')}
          </h2>
          <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
            {PAGES_OF_THE_BOOK.map(({ icon: Icon, key }) => (
              <li key={key} className="flex items-start gap-4 px-6 py-5">
                <Icon className="mt-0.5 h-6 w-6 shrink-0 text-primary" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-base font-semibold text-foreground">{t(`auth.book.${key}`)}</p>
                  <p className="text-sm text-muted-foreground">{t(`auth.book.${key}Hint`)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
