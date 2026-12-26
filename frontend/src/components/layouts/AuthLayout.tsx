import { Outlet } from 'react-router-dom';
import BrandMark from '@/components/common/BrandMark';
import LanguageSwitcher from '@/components/common/LanguageSwitcher';
import '@/pages/auth/authNotice.store';

/** One short form and the language choice, on every screen size. */
export default function AuthLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="mx-auto flex w-full max-w-md flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 pt-4 lg:max-w-none lg:px-10 lg:pt-8">
        <BrandMark />
        <LanguageSwitcher />
      </header>

      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-md flex-1 px-4 pb-10 pt-6 focus:outline-none lg:pt-16"
      >
        <Outlet />
      </main>
    </div>
  );
}
