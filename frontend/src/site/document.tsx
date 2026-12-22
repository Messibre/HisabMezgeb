import type { ReactElement } from 'react';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import { renderToStaticMarkup } from 'react-dom/server';
import am from '@/locales/am.json';
import en from '@/locales/en.json';
import ti from '@/locales/ti.json';
import type { AppLanguage } from '@/lib/language';
import LandingPage from '@/pages/landing/LandingPage';
import StaticNotFoundPage from '@/pages/landing/StaticNotFoundPage';
import { OPEN_APP_SCRIPT, THEME_SCRIPT } from './inlineScripts';
import { LANDING_PATHS } from './paths';

/**
 * Writes the public pages as complete HTML at build time (see scripts/site-plugin.ts).
 * They have no React in the browser, so there is nothing to hydrate.
 */

export interface SiteInfo {
  /** "https://…" without a slash at the end, or empty when nobody configured it. */
  siteUrl: string;
  googleVerification: string;
}

const LOCALES: Record<AppLanguage, { file: string; og: string; image: string; json: object }> = {
  am: { file: 'index.html', og: 'am_ET', image: '/og-image.png', json: am },
  ti: { file: 'ti.html', og: 'ti_ET', image: '/og-image-ti.png', json: ti },
  en: { file: 'en.html', og: 'en_US', image: '/og-image-en.png', json: en },
};
const LANGUAGES = Object.keys(LOCALES) as AppLanguage[];

const GEIST = '/node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2';
const ETHIOPIC = '/src/site/fonts/landing-ethiopic.woff2';

function translator(lang: AppLanguage) {
  const i18n = createInstance();
  void i18n.init({
    lng: lang,
    resources: { [lang]: { translation: LOCALES[lang].json } },
    initAsync: false,
    interpolation: { escapeValue: false },
  });
  return i18n;
}

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const meta = (name: string, content: string) =>
  `<meta ${/^(og|article):/.test(name) ? 'property' : 'name'}="${name}" content="${escape(content)}" />`;
const link = (rel: string, href: string, rest = '') =>
  `<link rel="${rel}" href="${href}"${rest} />`;
const preloadFont = (href: string) =>
  link('preload', href, ' as="font" type="font/woff2" crossorigin');

const COMMON_HEAD = [
  '<meta charset="UTF-8" />',
  meta('viewport', 'width=device-width, initial-scale=1.0, viewport-fit=cover'),
  meta('color-scheme', 'light dark'),
  '<meta name="theme-color" media="(prefers-color-scheme: light)" content="#f9f9f8" />',
  '<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#111411" />',
  `<script>${THEME_SCRIPT}</script>`,
  link('icon', '/favicon.svg', ' type="image/svg+xml"'),
  link('icon', '/favicon.ico', ' sizes="32x32"'),
  link('apple-touch-icon', '/apple-touch-icon.png', ' sizes="180x180"'),
];

function html(lang: string, head: string[], body: string) {
  return `<!doctype html>
<html lang="${lang}">
  <head>
    ${head.join('\n    ')}
  </head>
  <body>
    ${body}
  </body>
</html>
`;
}

/** What Telegram, WhatsApp and Facebook show. Images need a full address, so no address means no image. */
function shareTags(lang: AppLanguage, { siteUrl }: SiteInfo) {
  const { t } = translator(lang);
  const { og, image } = LOCALES[lang];
  return [
    meta('og:type', 'website'),
    meta('og:site_name', 'Hisab Mezgeb'),
    meta('og:title', t('seo.shareTitle')),
    meta('og:description', t('seo.description')),
    meta('og:locale', og),
    ...LANGUAGES.filter((l) => l !== lang).map((l) => meta('og:locale:alternate', LOCALES[l].og)),
    meta('twitter:card', 'summary_large_image'),
    meta('twitter:title', t('seo.shareTitle')),
    meta('twitter:description', t('seo.description')),
    ...(siteUrl
      ? [
          meta('og:image', siteUrl + image),
          meta('og:image:type', 'image/png'),
          meta('og:image:width', '1200'),
          meta('og:image:height', '630'),
          meta('og:image:alt', t('seo.imageAlt')),
          meta('twitter:image', siteUrl + image),
          meta('twitter:image:alt', t('seo.imageAlt')),
        ]
      : []),
  ];
}

const address = (siteUrl: string, lang: AppLanguage) => siteUrl + LANDING_PATHS[lang];

function structuredData(lang: AppLanguage, siteUrl: string) {
  const { t } = translator(lang);
  const url = address(siteUrl, lang);
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: `${siteUrl}/`,
        name: 'Hisab Mezgeb',
        alternateName: 'ሒሳብ መዝገብ',
        inLanguage: LANGUAGES,
      },
      {
        '@type': 'WebApplication',
        '@id': `${siteUrl}/#app`,
        url,
        name: 'Hisab Mezgeb',
        alternateName: 'ሒሳብ መዝገብ',
        description: t('seo.description'),
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any (web browser)',
        inLanguage: LANGUAGES,
        image: siteUrl + LOCALES[lang].image,
      },
    ],
  };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}

function renderLanding(lang: AppLanguage, site: SiteInfo) {
  const { siteUrl, googleVerification } = site;
  const i18n = translator(lang);
  const head = [
    ...COMMON_HEAD,
    `<script>${OPEN_APP_SCRIPT}</script>`,
    `<title>${escape(i18n.t('seo.title'))}</title>`,
    meta('description', i18n.t('seo.description')),
    ...(googleVerification ? [meta('google-site-verification', googleVerification)] : []),
    ...(siteUrl
      ? [
          link('canonical', address(siteUrl, lang)),
          ...LANGUAGES.map((l) => link('alternate', address(siteUrl, l), ` hreflang="${l}"`)),
          link('alternate', address(siteUrl, 'am'), ' hreflang="x-default"'),
          meta('og:url', address(siteUrl, lang)),
          structuredData(lang, siteUrl),
        ]
      : []),
    ...shareTags(lang, site),
    ...(lang === 'en' ? [] : [preloadFont(ETHIOPIC)]),
    preloadFont(GEIST),
    link('stylesheet', '/src/site/landing.css'),
  ];
  const page: ReactElement = (
    <I18nextProvider i18n={i18n}>
      <LandingPage />
    </I18nextProvider>
  );
  return html(
    lang,
    head,
    `${renderToStaticMarkup(page)}
    <script type="module" src="/src/site/landing.ts"></script>`
  );
}

function renderNotFound() {
  const i18n = translator('am');
  return html(
    'am',
    [
      ...COMMON_HEAD,
      `<title>${escape(i18n.t('notFound.documentTitle'))}</title>`,
      meta('robots', 'noindex'),
      link('stylesheet', '/src/site/landing.css'),
    ],
    renderToStaticMarkup(
      <I18nextProvider i18n={i18n}>
        <StaticNotFoundPage
          others={(['ti', 'en'] as const).map((lang) => {
            const { t } = translator(lang);
            return {
              lang,
              heading: t('notFound.heading'),
              start: t('landing.notFound.start'),
            };
          })}
        />
      </I18nextProvider>
    )
  );
}

/** Fills one HTML file of the build. Files not made here (app.html) come back with the shared head tags. */
export function renderDocument(file: string, source: string, site: SiteInfo): string {
  const lang = LANGUAGES.find((l) => LOCALES[l].file === file);
  if (lang) return renderLanding(lang, site);
  if (file === '404.html') return renderNotFound();
  return source.replace(
    '<!--shared-head-->',
    [`<script>${THEME_SCRIPT}</script>`, ...shareTags('am', site)].join('\n    ')
  );
}

/**
 * Private pages are not blocked here: Google must be able to open them to read
 * their "noindex" (header in vercel.json, meta tag in app.html).
 */
export function renderRobots(siteUrl: string): string {
  return [
    '# Search engines and AI assistants are welcome on the public pages.',
    'User-agent: *',
    'Allow: /',
    ...(siteUrl ? ['', `Sitemap: ${siteUrl}/sitemap.xml`] : []),
    '',
  ].join('\n');
}

export function renderSitemap(siteUrl: string): string {
  const alternates = [...LANGUAGES.map((l) => [l, l] as const), ['x-default', 'am'] as const]
    .map(
      ([hreflang, lang]) =>
        `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${address(siteUrl, lang)}"/>`
    )
    .join('\n');
  const urls = LANGUAGES.map(
    (lang) => `  <url>\n    <loc>${address(siteUrl, lang)}</loc>\n${alternates}\n  </url>`
  );
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
}

export function renderLlms(siteUrl: string): string {
  return `# Hisab Mezgeb (ሒሳብ መዝገብ)

> A web app for small shops in Ethiopia. The owner writes down daily sales and spending and what customers owe, on a phone, instead of in a paper book.

- Languages: Amharic, Tigrigna and English.
- Dates: Ethiopian or Gregorian calendar.
- Income and customer debts are kept apart. A debt payment does not change income.
- Reports for a day, week, month or chosen period, with PDF, Word and CSV download.
- An account needs a phone number and a password. Records are visible only inside that account.
- Saving needs an internet connection.

## Pages

- [Amharic](${address(siteUrl, 'am')})
- [Tigrigna](${address(siteUrl, 'ti')})
- [English](${address(siteUrl, 'en')})
`;
}
