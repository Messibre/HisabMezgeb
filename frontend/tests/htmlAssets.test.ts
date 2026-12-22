import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import sharp from 'sharp';
import { renderDocument } from '@/site/document';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.resolve(rootDir, 'public');
const SITE = 'https://shop.test';
const site = { siteUrl: SITE, googleVerification: 'token"1' };

const parse = (html: string) => new DOMParser().parseFromString(html, 'text/html');
const content = (doc: Document, name: string) =>
  doc.querySelector(`meta[name="${name}"], meta[property="${name}"]`)?.getAttribute('content');

const PAGES = [
  { file: 'index.html', lang: 'am', url: `${SITE}/`, locale: 'am_ET', image: 'og-image.png' },
  { file: 'ti.html', lang: 'ti', url: `${SITE}/ti`, locale: 'ti_ET', image: 'og-image-ti.png' },
  { file: 'en.html', lang: 'en', url: `${SITE}/en`, locale: 'en_US', image: 'og-image-en.png' },
];

describe.each(PAGES)('public page $file', ({ file, lang, url, locale, image }) => {
  const html = renderDocument(file, '', site);
  const doc = parse(html);

  it('has its language, a title and a description of a useful length', () => {
    expect(doc.documentElement.lang).toBe(lang);
    expect(doc.title).toContain('Hisab Mezgeb');
    expect(doc.title.length).toBeLessThan(65);
    expect(content(doc, 'description')!.length).toBeLessThan(160);
    expect(content(doc, 'robots')).toBeUndefined();
  });

  it('carries the whole text without JavaScript', () => {
    expect(doc.querySelectorAll('h1')).toHaveLength(1);
    expect(doc.querySelectorAll('h2').length).toBeGreaterThanOrEqual(4);
    expect(doc.querySelector('a[href="/register"]')).not.toBeNull();
    expect(doc.querySelector('header a[href="/login"]')).not.toBeNull();
  });

  it('names itself as canonical and points to every language', () => {
    expect(doc.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(url);
    const alternates = [...doc.querySelectorAll('link[rel="alternate"]')].map(
      (l) => `${l.getAttribute('hreflang')} ${l.getAttribute('href')}`
    );
    expect(alternates).toEqual([
      `am ${SITE}/`,
      `ti ${SITE}/ti`,
      `en ${SITE}/en`,
      `x-default ${SITE}/`,
    ]);
  });

  it('has a complete link preview with an image that exists', () => {
    expect(content(doc, 'og:url')).toBe(url);
    expect(content(doc, 'og:locale')).toBe(locale);
    expect(doc.querySelectorAll('meta[property="og:locale:alternate"]')).toHaveLength(2);
    expect(content(doc, 'og:title')).toBeTruthy();
    expect(content(doc, 'og:image')).toBe(`${SITE}/${image}`);
    expect(content(doc, 'twitter:image')).toBe(`${SITE}/${image}`);
    expect(content(doc, 'og:image:width')).toBe('1200');
    expect(content(doc, 'og:image:height')).toBe('630');
    expect(content(doc, 'og:image:alt')).toBeTruthy();
    expect(content(doc, 'twitter:image:alt')).toBeTruthy();
    expect(content(doc, 'twitter:card')).toBe('summary_large_image');
    expect(fs.existsSync(path.join(publicDir, image))).toBe(true);
  });

  it('claims no rating and no price in its structured data', () => {
    const data = JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!);
    const types = data['@graph'].map((item: { '@type': string }) => item['@type']);
    expect(types).toEqual(['WebSite', 'WebApplication']);
    expect(JSON.stringify(data)).not.toMatch(/aggregateRating|"review"|"offers"|"price"/);
  });

  it('has the Search Console tag only when a value is set', () => {
    expect(content(doc, 'google-site-verification')).toBe('token"1');
    const without = renderDocument(file, '', { siteUrl: SITE, googleVerification: '' });
    expect(without).not.toContain('google-site-verification');
  });

  it('leaves out everything that needs a full address when none is configured', () => {
    const bare = parse(renderDocument(file, '', { siteUrl: '', googleVerification: '' }));
    expect(bare.querySelector('link[rel="canonical"], link[rel="alternate"]')).toBeNull();
    expect(content(bare, 'og:url')).toBeUndefined();
    expect(content(bare, 'og:image')).toBeUndefined();
    expect(content(bare, 'twitter:image')).toBeUndefined();
    expect(content(bare, 'og:title')).toBeTruthy();
  });

  it('keeps viewport-fit, color-scheme and theme colours', () => {
    expect(content(doc, 'viewport')).toContain('viewport-fit=cover');
    expect(content(doc, 'color-scheme')).toBe('light dark');
    const colours = [...doc.querySelectorAll('meta[name="theme-color"]')].map(
      (m) => `${m.getAttribute('media')} ${m.getAttribute('content')}`
    );
    expect(colours).toEqual([
      '(prefers-color-scheme: light) #f9f9f8',
      '(prefers-color-scheme: dark) #111411',
    ]);
  });

  it('refers only to local files that exist', () => {
    const files = [...doc.querySelectorAll('head link[href^="/"], script[src]')].map(
      (el) => el.getAttribute('href') ?? el.getAttribute('src')!
    );
    expect(files.length).toBeGreaterThan(4);
    for (const ref of files) {
      const found = [publicDir, rootDir].some((dir) => fs.existsSync(path.join(dir, ref)));
      expect(found, `Missing file: ${ref}`).toBe(true);
    }
  });
});

describe('app.html and 404.html', () => {
  const app = parse(
    renderDocument('app.html', fs.readFileSync(path.join(rootDir, 'app.html'), 'utf8'), site)
  );

  it('are never listed by search engines', () => {
    expect(content(app, 'robots')).toBe('noindex');
    expect(content(parse(renderDocument('404.html', '', site)), 'robots')).toBe('noindex');
  });

  it('the app shell holds no landing page, no canonical and no customer address in referrers', () => {
    expect(app.querySelector('h1')).toBeNull();
    expect(app.querySelector('#root')?.innerHTML).toBe('');
    expect(app.querySelector('link[rel="canonical"]')).toBeNull();
    expect(content(app, 'referrer')).toBe('strict-origin');
  });

  it('a shared link to /register still has a preview', () => {
    expect(content(app, 'og:title')).toBeTruthy();
    expect(content(app, 'og:image')).toBe(`${SITE}/og-image.png`);
  });
});

describe('Icons and preview images', () => {
  it('verifies brand/logo.svg and favicon.svg exist and are valid SVGs', () => {
    const logoPath = path.join(publicDir, 'brand', 'logo.svg');
    const faviconSvgPath = path.join(publicDir, 'favicon.svg');
    expect(fs.existsSync(logoPath)).toBe(true);
    expect(fs.existsSync(faviconSvgPath)).toBe(true);

    const logoContent = fs.readFileSync(logoPath, 'utf8');
    expect(logoContent).toContain('<svg');
    expect(logoContent).toContain('#2e5a27'); // primary-green
  });

  it('verifies favicon.ico exists and is non-empty', () => {
    const icoPath = path.join(publicDir, 'favicon.ico');
    expect(fs.existsSync(icoPath)).toBe(true);
    const stats = fs.statSync(icoPath);
    expect(stats.size).toBeGreaterThan(0);
  });

  it('verifies apple-touch-icon.png is 180x180 and has NO transparency (hasAlpha: false)', async () => {
    const appleIconPath = path.join(publicDir, 'apple-touch-icon.png');
    expect(fs.existsSync(appleIconPath)).toBe(true);

    const meta = await sharp(appleIconPath).metadata();
    expect(meta.width).toBe(180);
    expect(meta.height).toBe(180);
    expect(meta.format).toBe('png');
    expect(meta.hasAlpha).toBe(false);
  });

  it('verifies icon-192.png, icon-512.png, and icon-512-maskable.png have correct dimensions and no transparency', async () => {
    const icon192 = await sharp(path.join(publicDir, 'icon-192.png')).metadata();
    expect(icon192.width).toBe(192);
    expect(icon192.height).toBe(192);
    expect(icon192.hasAlpha).toBe(false);

    const icon512 = await sharp(path.join(publicDir, 'icon-512.png')).metadata();
    expect(icon512.width).toBe(512);
    expect(icon512.height).toBe(512);
    expect(icon512.hasAlpha).toBe(false);

    const icon512Maskable = await sharp(path.join(publicDir, 'icon-512-maskable.png')).metadata();
    expect(icon512Maskable.width).toBe(512);
    expect(icon512Maskable.height).toBe(512);
    expect(icon512Maskable.hasAlpha).toBe(false);
  });

  it.each(PAGES)('$image is a PNG of 1200x630, under 300 KB', async ({ image }) => {
    const file = path.join(publicDir, image);
    const meta = await sharp(file).metadata();
    expect(meta.format).toBe('png');
    expect([meta.width, meta.height]).toEqual([1200, 630]);
    expect(meta.hasAlpha).toBe(false);
    expect(fs.statSync(file).size).toBeLessThan(300 * 1024);
  });

  it('has no second manifest or hand-written crawler files next to the generated ones', () => {
    for (const file of ['site.webmanifest', 'robots.txt', 'sitemap.xml'])
      expect(fs.existsSync(path.join(publicDir, file))).toBe(false);
  });
});
