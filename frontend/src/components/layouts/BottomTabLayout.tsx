import { useEffect, useRef } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Home, NotebookPen, Users, BarChart3, Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '@/constants';
import { useCalendar } from '@/store/calendar.store';
import BrandMark from '@/components/common/BrandMark';

const TABS = [
  { to: ROUTES.HOME, icon: Home, labelKey: 'nav.home' },
  { to: ROUTES.ENTRIES, icon: NotebookPen, labelKey: 'nav.entries' },
  { to: ROUTES.DEBTS, icon: Users, labelKey: 'nav.debts' },
  { to: ROUTES.REPORTS, icon: BarChart3, labelKey: 'nav.reports' },
  { to: ROUTES.SETTINGS, icon: Settings, labelKey: 'nav.settings' },
] as const;

/**
 * Phones and tablets: bottom tab bar. 1024px and up: a left sidebar with the same
 * five destinations instead. Only one navigation is visible at a time.
 */
export default function BottomTabLayout() {
  const { t } = useTranslation();
  // Re-mount the page when the calendar setting changes so every date re-renders.
  const calendar = useCalendar();
  const navRef = useRef<HTMLElement>(null);

  // The bar grows with large text (it wraps to a second row), so the page asks for
  // its real height instead of assuming one. 0 on PC, where the bar is hidden.
  useEffect(() => {
    const nav = navRef.current;
    if (!nav || typeof ResizeObserver === 'undefined') return;
    const root = document.documentElement;
    const observer = new ResizeObserver(() =>
      root.style.setProperty('--bottom-nav-height', `${nav.offsetHeight}px`)
    );
    observer.observe(nav);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--bottom-nav-height');
    };
  }, []);

  return (
    <div className="relative flex min-h-dvh w-full flex-col bg-background lg:flex-row">
      <aside
        aria-label={t('nav.sidebar')}
        className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col overflow-y-auto border-r border-border bg-card px-4 py-5 lg:flex"
      >
        <BrandMark className="mb-8 px-2" />

        <nav className="flex flex-col gap-1">
          {TABS.map(({ to, icon: Icon, labelKey }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex min-h-12 items-center gap-3 rounded-lg px-3 text-sm transition-colors duration-150 ${
                  isActive
                    ? 'bg-nav-active-bg font-bold text-nav-active-fg'
                    : 'font-medium text-on-surface-variant hover:bg-muted hover:text-foreground'
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{t(labelKey)}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <main
        id="main"
        tabIndex={-1}
        className="min-w-0 flex-1 pb-[calc(var(--bottom-nav-height)+1.5rem)] focus:outline-none lg:pb-12"
      >
        <Outlet key={calendar} />
      </main>

      <nav
        ref={navRef}
        aria-label={t('nav.bottom')}
        className="fixed inset-x-0 bottom-0 z-40 flex flex-wrap justify-center border-t border-border bg-card px-1 pb-[env(safe-area-inset-bottom,0px)] lg:hidden"
      >
        {TABS.map(({ to, icon: Icon, labelKey }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex min-h-[64px] min-w-0 flex-1 basis-13 flex-col items-center justify-center gap-0.5 rounded-lg py-[6px] transition-colors duration-150 sm:max-w-36 ${
                isActive ? 'text-nav-active-fg' : 'text-nav-inactive hover:text-foreground'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`flex h-[32px] w-[56px] items-center justify-center rounded-full transition-colors duration-150 ${
                    isActive ? 'bg-nav-active-bg' : ''
                  }`}
                >
                  <Icon
                    className="h-[24px] w-[24px]"
                    strokeWidth={isActive ? 2.4 : 2}
                    aria-hidden="true"
                  />
                </span>
                <span
                  className={`max-w-full whitespace-nowrap text-center text-xs leading-tight ${isActive ? 'font-bold' : 'font-medium'}`}
                >
                  {t(labelKey)}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
