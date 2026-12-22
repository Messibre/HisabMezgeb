import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { ROUTES } from '@/constants';
import { LANDING_PATHS } from '@/site/paths';
import { renderLlms, renderRobots, renderSitemap } from '@/site/document';
import { resolveSiteUrl } from '../scripts/site-plugin';

const SITE = 'https://shop.test';
const vercel = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../vercel.json'), 'utf8')) as {
  redirects: { source: string; destination: string; permanent: boolean }[];
  rewrites: { source: string; destination: string }[];
  headers: { source: string; headers: { key: string; value: string }[] }[];
};

const find = <T extends { source: string }>(rules: T[], address: string) =>
  rules.filter(({ source }) => new RegExp(`^${source.replace(/:\w+/g, '[^/]+')}$`).test(address));
const target = (address: string) => find(vercel.rewrites, address)[0]?.destination;
const robotsHeader = (address: string) =>
  find(vercel.headers, address)
    .flatMap((rule) => rule.headers)
    .find(({ key }) => key === 'X-Robots-Tag')?.value;

describe('vercel.json', () => {
  const appRoutes = Object.values(ROUTES)
    .filter((route) => route !== ROUTES.LANDING)
    .map((route) => route.replace(':customerId', 'some-id'));

  it.each(appRoutes)('%s opens the app and is not listed by search engines', (route) => {
    expect(target(route)).toBe('/app.html');
    expect(robotsHeader(route)).toBe('noindex');
  });

  it('gives each language its own page, open to search engines', () => {
    expect(target('/')).toBeUndefined();
    expect(target('/ti')).toBe('/ti.html');
    expect(target('/en')).toBe('/en.html');
    Object.values(LANDING_PATHS).forEach((p) => expect(robotsHeader(p)).toBeUndefined());
    expect(find(vercel.redirects, '/am')[0]).toMatchObject({ destination: '/', permanent: true });
  });

  it.each(['/nothing', '/homes', '/debts/a/b', '/sw.js', '/og-image.png', '/api/v1/income'])(
    'leaves %s alone, so an unknown address is a real 404',
    (address) => {
      expect(target(address)).toBeUndefined();
    }
  );
});

describe('robots.txt, sitemap.xml and llms.txt', () => {
  it('blocks nothing, because Google must open a private page to see its noindex', () => {
    expect(renderRobots(SITE)).toContain('Allow: /');
    expect(renderRobots(SITE)).not.toContain('Disallow');
    expect(renderRobots(SITE)).toContain(`Sitemap: ${SITE}/sitemap.xml`);
    expect(renderRobots('')).not.toContain('Sitemap');
  });

  it('lists the three public pages, each with all its languages', () => {
    const xml = new DOMParser().parseFromString(renderSitemap(SITE), 'application/xml');
    expect(xml.querySelector('parsererror')).toBeNull();
    expect([...xml.querySelectorAll('loc')].map((l) => l.textContent)).toEqual([
      `${SITE}/`,
      `${SITE}/ti`,
      `${SITE}/en`,
    ]);
    for (const url of xml.querySelectorAll('url')) {
      const links = [...url.getElementsByTagName('xhtml:link')].map(
        (l) => `${l.getAttribute('hreflang')} ${l.getAttribute('href')}`
      );
      expect(links).toEqual([
        `am ${SITE}/`,
        `ti ${SITE}/ti`,
        `en ${SITE}/en`,
        `x-default ${SITE}/`,
      ]);
    }
  });

  it('keeps llms.txt to public pages', () => {
    expect(renderLlms(SITE)).toContain(`${SITE}/ti`);
    expect(renderLlms(SITE)).not.toMatch(/\/(home|debts|entries|reports|settings)\b/);
  });
});

describe('resolveSiteUrl', () => {
  it('prefers the address the owner set, then the production domain on Vercel', () => {
    const VERCEL_PROJECT_PRODUCTION_URL = 'project.vercel.test';
    expect(resolveSiteUrl({ VITE_SITE_URL: `${SITE}/`, VERCEL_PROJECT_PRODUCTION_URL })).toBe(SITE);
    expect(resolveSiteUrl({ VITE_SITE_URL: '', VERCEL_PROJECT_PRODUCTION_URL })).toBe(
      'https://project.vercel.test'
    );
    expect(resolveSiteUrl({})).toBe('');
  });

  it.each(['shop.test', 'https://shop.test/app', '/'])('refuses "%s"', (VITE_SITE_URL) => {
    expect(() => resolveSiteUrl({ VITE_SITE_URL })).toThrow(/VITE_SITE_URL/);
  });
});
