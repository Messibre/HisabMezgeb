# Landing page, search engines and link previews

## Addresses

| Address | What it is | Search engines |
|---|---|---|
| `/` | Landing page in Amharic, also the default for other languages (`x-default`) | listed |
| `/ti` | Landing page in Tigrigna | listed |
| `/en` | Landing page in English | listed |
| `/am`, `/index.html`, `/ti.html`, `/en.html` | Permanent redirect to the address above | |
| `/login`, `/register` | App | `noindex` |
| `/home`, `/entries`, `/debts`, `/debts/<id>`, `/reports`, `/settings` | App | `noindex` |
| anything else | `404.html` with status 404 | `noindex` |

`frontend/vercel.json` holds these rules. `npm run dev` and `npm run preview` read the same file, so a wrong rule shows up on your computer too. `tests/siteRules.test.ts` fails when a route in `src/constants` has no rule.

`/login` and `/register` are `noindex` because without JavaScript they are an empty page, and they have one address for three languages. The landing page links to both.

## How the pages are made

`frontend/scripts/site-plugin.ts` runs during `npm run build`. It draws `src/pages/landing/LandingPage.tsx` once per language and writes complete HTML files. The visitor's browser gets no React on these pages, so nothing has to be hydrated and nothing changes after loading.

- `index.html`, `ti.html`, `en.html` and `404.html` in `frontend/` are placeholders. The plugin replaces their whole content.
- `app.html` is the page of the app. It contains no landing page text.
- `src/site/document.tsx` writes the head tags, `robots.txt`, `sitemap.xml` and `llms.txt`.
- Texts are in `src/locales/*.json` under `landing` and `seo`.
- The language comes from the address only. A saved language does not change the page.
- A small script in the head sends a visitor with a saved account to `/home` before anything is drawn.
- The figures on the page are invented. The page says so.

After changing texts:

| Changed | Run in `frontend/` | Needs |
|---|---|---|
| `seo.shareTitle`, `landing.demo.*` | `NODE_PATH=$(npm root -g) node scripts/render-og.mjs` | Playwright, installed globally |
| new Ge'ez letters | `python3 scripts/subset-landing-font.py` | `pip install fonttools brotli` |
| `public/brand/logo.svg` | `node scripts/generate-assets.js` | nothing extra |

Skipping the font step breaks nothing. The browser then also downloads the full font, about 194 KB.

## Settings

| Variable | Effect | When empty |
|---|---|---|
| `VITE_SITE_URL` | Canonical and language links, preview images, `sitemap.xml` | On Vercel the production domain of the project is used. Elsewhere all of these are left out and the build prints a warning. |
| `VITE_GOOGLE_SITE_VERIFICATION` | Search Console tag on the three landing pages | no tag |

`VERCEL_PROJECT_PRODUCTION_URL` is the shortest custom domain of the project, or the `vercel.app` address when there is none. Set `VITE_SITE_URL` yourself when the project has more than one domain.

`robots.txt` blocks nothing. Google has to open a private page to see its `noindex`. A blocked page can still be listed by its address. AI assistants fall under the same rule, `User-agent: *`.

The structured data is `WebSite` and `WebApplication` with facts only. It has no price and no rating, so Google shows no rich result for it.

## Visitor counts

The app and the landing pages use Vercel Web Analytics, in production builds only. Page views are counted. There are no custom events.

`src/site/analytics.ts` changes every address before it is sent:

- `/debts/<customer id>` becomes `/debts/[customerId]`.
- Everything after `?` or `#` is removed.
- An unknown address becomes `/other`.

`app.html` also sets `referrer` to `strict-origin`, so no request carries the address of a customer's page.

## Steps for the owner

1. Vercel, project, Settings, Environment Variables. Add `VITE_SITE_URL` for Production, for example `https://your-domain`, without a slash at the end.
2. Vercel, project, Analytics. Turn on Web Analytics.
3. Deploy again. Both settings only work from the next deployment.
4. [Google Search Console](https://search.google.com/search-console). Add a property of type "URL prefix" with your address. Choose "HTML tag" and copy only the text inside `content="…"`.
5. Add that text in Vercel as `VITE_GOOGLE_SITE_VERIFICATION` and deploy again. Then press Verify. Keep the variable, because Google checks it again later.
6. In Search Console open Sitemaps and send `sitemap.xml`.
7. Send your address to yourself in Telegram and WhatsApp and look at the preview. For an old preview, send the link to `@WebpageBot` in Telegram. For Facebook use the [Sharing Debugger](https://developers.facebook.com/tools/debug/).
8. Open `your-domain/nothing-here`. The "page not found" page must appear.

Google can take days or weeks to list a new page.

## What was checked

Checked locally with a small server that applies `vercel.json`: addresses, status codes, `noindex` headers, pages without JavaScript, the service worker, and the update from the previous version.

Only a real deployment can show: that Vercel applies the rules the same way, link previews in Telegram, WhatsApp and Facebook, Search Console verification, and page views arriving in Vercel.
