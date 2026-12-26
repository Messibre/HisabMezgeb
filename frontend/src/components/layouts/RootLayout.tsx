import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, ScrollRestoration, type Location } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Every freshly loaded page has the key "default", so without the path one page would open at the
// scroll position of another.
const scrollKey = ({ key, pathname }: Location) => (key === 'default' ? pathname : key);

export default function RootLayout() {
  const { t } = useTranslation();
  const location = useLocation();
  const isFirstRender = useRef(true);
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    // Skip route focus shift on first render so we don't disrupt initial page load
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    // Give page time to mount
    const timer = setTimeout(() => {
      const heading = document.querySelector<HTMLElement>('main h1, h1');
      const target = heading ?? document.querySelector<HTMLElement>('#main');
      // A page that opened with its field ready to type in keeps that focus.
      const typing = document.activeElement instanceof HTMLInputElement;
      if (target && !typing) {
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
      // Only the title: a page without one must not be read out as a whole.
      setAnnouncement(heading?.textContent?.trim() || document.title);
    }, 100);

    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <>
      {/* WCAG 2.4.1 Skip Link */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:px-4 focus:py-3 focus:bg-primary focus:text-on-primary focus:font-semibold focus:rounded-xl"
      >
        {t('common.skipToContent', 'Skip to main content')}
      </a>

      {/* Screen-reader polite route announcer */}
      <div
        id="route-announcer"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
        data-testid="route-announcer"
      >
        {announcement}
      </div>

      <ScrollRestoration getKey={scrollKey} />
      <Outlet />
    </>
  );
}
