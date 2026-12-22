import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import i18n from '@/lib/i18n';
import LandingPage from '@/pages/landing/LandingPage';
import StaticNotFoundPage from '@/pages/landing/StaticNotFoundPage';
import { OPEN_APP_SCRIPT } from '@/site/inlineScripts';

const TEXTS = {
  am: { h1: 'የሱቅዎን ሽያጭ፣ ወጪና ዕዳ በስልክዎ ይመዝግቡ', start: 'አሁን ይጀምሩ', login: 'ይግቡ', name: 'አማርኛ' },
  ti: {
    h1: 'ናይ ድኳንኩም መሸጣ፣ ወጻእን ዕዳን ብስልክኹም መዝግቡ',
    start: 'ሕጂ ጀምሩ',
    login: 'እተዉ',
    name: 'ትግርኛ',
  },
  en: {
    h1: "Write your shop's sales, spending and debts on your phone",
    start: 'Start now',
    login: 'Log in',
    name: 'English',
  },
} as const;

describe('Landing page', () => {
  describe.each(Object.entries(TEXTS))('%s', (lang, text) => {
    beforeEach(async () => {
      await i18n.changeLanguage(lang);
      render(<LandingPage />);
    });

    it('says in one heading what the app is for', () => {
      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(text.h1);
    });

    it('starts at /register and has log in in the header', () => {
      const starts = screen.getAllByRole('link', { name: text.start });
      expect(starts.length).toBeGreaterThan(0);
      starts.forEach((link) => expect(link).toHaveAttribute('href', '/register'));

      const header = screen.getByRole('banner');
      expect(within(header).getByRole('link', { name: text.login })).toHaveAttribute(
        'href',
        '/login'
      );
    });

    it('links to every language and marks the one on screen', () => {
      const nav = screen.getByRole('navigation');
      const links = within(nav).getAllByRole('link');
      expect(links.map((link) => link.getAttribute('href'))).toEqual(['/', '/ti', '/en']);
      const current = links.filter((link) => link.hasAttribute('aria-current'));
      expect(current).toHaveLength(1);
      expect(current[0]).toHaveTextContent(text.name);
    });

    it('shows no key instead of a text', () => {
      expect(document.body.textContent).not.toMatch(/\b(landing|common|money|categories)\.\w/);
    });

    it('never skips a heading level', () => {
      const levels = screen.getAllByRole('heading').map((h) => Number(h.tagName[1]));
      levels.slice(1).forEach((level, i) => expect(level - levels[i]).toBeLessThanOrEqual(1));
    });
  });
});

describe('404.html', () => {
  it('comes in Amharic first and leads to the start in each language', async () => {
    await i18n.changeLanguage('am');
    render(
      <StaticNotFoundPage
        others={[
          { lang: 'ti', heading: 'እዚ ገጽ የለን', start: 'ናብ መጀመርታ ገጽ' },
          { lang: 'en', heading: 'This page does not exist', start: 'Go to the start page' },
        ]}
      />
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('ይህ ገጽ የለም');
    const hrefs = screen.getAllByRole('link').map((link) => link.getAttribute('href'));
    expect(hrefs).toEqual(['/', '/home', '/ti', '/en']);
  });
});

describe('Opening the app from the landing page', () => {
  const run = (saved: string | null) => {
    const replace = vi.fn();
    const root = { style: { display: '' } };
    new Function('localStorage', 'location', 'document', OPEN_APP_SCRIPT)(
      { getItem: (key: string) => (key === 'hisab-auth' ? saved : null) },
      { replace },
      { documentElement: root }
    );
    return { replace, root };
  };

  it('sends a visitor with a saved account to /home and draws nothing first', () => {
    const { replace, root } = run(JSON.stringify({ state: { account: { id: '1' } }, version: 0 }));
    expect(replace).toHaveBeenCalledWith('/home');
    expect(root.style.display).toBe('none');
  });

  it.each([null, 'not json', JSON.stringify({ state: { account: null }, version: 0 })])(
    'leaves everyone else on the page (%s)',
    (saved) => {
      const { replace, root } = run(saved);
      expect(replace).not.toHaveBeenCalled();
      expect(root.style.display).toBe('');
    }
  );
});
