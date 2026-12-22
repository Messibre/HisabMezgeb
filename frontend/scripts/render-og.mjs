/**
 * Draws the pictures that Telegram, WhatsApp and Facebook show for a shared link.
 * Texts come from src/locales. Run it after changing seo.shareTitle or landing.demo.*:
 *
 *   NODE_PATH=$(npm root -g) node scripts/render-og.mjs
 *
 * It needs Playwright with Chromium installed globally. The normal build does not:
 * the PNG files are committed. A browser is used because it joins Ge'ez text correctly.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => fs.readFileSync(path.join(root, file));
const font = (file) => `url(data:font/woff2;base64,${read(file).toString('base64')})`;

const FILES = { am: 'og-image.png', ti: 'og-image-ti.png', en: 'og-image-en.png' };
const GEIST = font('node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2');
const ETHIOPIC = font(
  'node_modules/@fontsource-variable/noto-sans-ethiopic/files/noto-sans-ethiopic-ethiopic-wght-normal.woff2'
);
const logo = read('public/brand/logo.svg').toString();

function page(lang) {
  const { brand, landing, seo } = JSON.parse(read(`src/locales/${lang}.json`));
  const other = lang === 'en' ? 'ሒሳብ መዝገብ' : 'Hisab Mezgeb';
  const lines = [
    [landing.demo.sales, '4,250'],
    [landing.demo.bought, '1,800'],
    [landing.demo.credit, '350'],
  ];
  return `<!doctype html><html lang="${lang}"><meta charset="utf-8"><style>
    @font-face { font-family: Geist; font-weight: 100 900; src: ${GEIST}; }
    @font-face { font-family: Ethiopic; font-weight: 100 900; src: ${ETHIOPIC}; }
    * { box-sizing: border-box; margin: 0; }
    body { width: 1200px; height: 630px; overflow: hidden; background: #f9f9f8; color: #191c19;
      font-family: Geist, Ethiopic; padding: 56px 0 56px 64px; display: flex; gap: 48px; }
    .text { width: 660px; display: flex; flex-direction: column; justify-content: space-between; }
    .brand { display: flex; align-items: center; gap: 20px; font-size: 38px; font-weight: 700; }
    .brand svg { width: 84px; height: 84px; }
    .brand span { color: #4d5149; font-weight: 500; }
    h1 { font-size: ${lang === 'en' ? 74 : 78}px; line-height: 1.2; font-weight: 700; text-wrap: balance; }
    .paper { width: 470px; height: 640px; margin-top: 24px; transform: rotate(-3deg); background: #fdf6e3;
      border: 2px solid #d9cfb4; border-radius: 6px; padding-left: 34px; color: #2b4673; }
    .lines { height: 100%; border-left: 4px solid #d98c7a; padding-top: 14px; }
    .line { height: 88px; display: flex; align-items: flex-end; justify-content: space-between;
      padding: 0 60px 12px 20px; border-bottom: 2px solid #d9cfb4; font-size: ${lang === 'en' ? 33 : 38}px; font-style: italic; white-space: nowrap; }
  </style><body>
    <div class="text">
      <div class="brand">${logo}<p>${brand.name}<br><span>${other}</span></p></div>
      <h1>${seo.shareTitle}</h1>
    </div>
    <div class="paper"><div class="lines">
      ${lines.map(([label, amount]) => `<div class="line"><span>${label}</span><span>${amount}</span></div>`).join('')}
      ${'<div class="line"></div>'.repeat(4)}
    </div></div>
  </body></html>`;
}

const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [lang, file] of Object.entries(FILES)) {
  await tab.setContent(page(lang));
  await tab.evaluate(() => document.fonts.ready);
  const target = path.join(root, 'public', file);
  await sharp(await tab.screenshot())
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toFile(target);
  console.log(`${file} ${Math.round(fs.statSync(target).size / 1024)} KB`);
}
await browser.close();
