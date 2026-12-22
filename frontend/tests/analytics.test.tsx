import { describe, it, expect, beforeEach } from 'vitest';
import { act, render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import AppAnalytics from '@/site/AppAnalytics';
import { redactEvent, redactPath } from '@/site/analytics';
import { ROUTES } from '@/constants';

const ID = '3f0a7c1e-9b1d-4c55-8a1e-1f2d3c4b5a69';

describe('redactPath', () => {
  it('keeps the known addresses', () => {
    for (const path of ['/', '/ti', '/en', ROUTES.LOGIN, ROUTES.REGISTER, ROUTES.HOME])
      expect(redactPath(path)).toBe(path);
    for (const path of [ROUTES.ENTRIES, ROUTES.DEBTS, ROUTES.REPORTS, ROUTES.SETTINGS])
      expect(redactPath(path)).toBe(path);
  });

  it('removes the customer id', () => {
    expect(redactPath(`/debts/${ID}`)).toBe('/debts/[customerId]');
    expect(redactPath(`/debts/${ID}/`)).toBe('/debts/[customerId]');
    expect(redactPath(`/debts/${ID}/anything/አበበ`)).toBe('/debts/[customerId]');
  });

  it('never repeats an address it does not know', () => {
    expect(redactPath('/0911000001')).toBe('/other');
    expect(redactPath(`//debts/${ID}`)).toBe('/other');
  });
});

describe('redactEvent', () => {
  const send = (url: string) => redactEvent({ type: 'pageview', url })?.url;

  it('removes id, query string and hash', () => {
    expect(send(`https://shop.test/debts/${ID}?edit=1#note`)).toBe(
      'https://shop.test/debts/[customerId]'
    );
    expect(send(`https://shop.test/entries?date=2026-11-14&edit=${ID}`)).toBe(
      'https://shop.test/entries'
    );
    expect(send('https://shop.test/en?name=Abebe')).toBe('https://shop.test/en');
  });

  it('is stable when applied twice', () => {
    expect(send('https://shop.test/debts/[customerId]')).toBe(
      'https://shop.test/debts/[customerId]'
    );
  });

  it('drops an event it cannot read', () => {
    expect(redactEvent({ type: 'pageview', url: 'not a url' })).toBeNull();
    expect(redactEvent({ type: 'pageview', url: 'https://shop.test/%E0%A4%A' })).toBeNull();
  });
});

describe('AppAnalytics', () => {
  beforeEach(() => {
    window.va = undefined;
    window.vaq = undefined;
    document.head.querySelectorAll('script').forEach((script) => script.remove());
  });

  it('counts a page change once and hands over no customer id', async () => {
    const router = createMemoryRouter([{ path: '*', element: <AppAnalytics /> }], {
      initialEntries: ['/debts'],
    });
    render(<RouterProvider router={router} />);
    await act(() => router.navigate(`/debts/${ID}?from=list`));

    const views = (window.vaq ?? []).filter(([kind]) => kind === 'pageview');
    expect(views).toEqual([
      ['pageview', { route: '/debts', path: '/debts' }],
      ['pageview', { route: '/debts/[customerId]', path: '/debts/[customerId]' }],
    ]);
    expect(JSON.stringify(window.vaq)).not.toContain(ID);
    // Without this the script would also report the real address by itself.
    expect(document.head.querySelector('script')?.dataset.disableAutoTrack).toBe('1');
  });
});
