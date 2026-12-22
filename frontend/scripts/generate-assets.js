/**
 * Draws every icon from public/brand/logo.svg:  node scripts/generate-assets.js
 * The preview images for links are made by scripts/render-og.mjs.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import ico from 'sharp-ico';

const publicDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public');
const GREEN = '#2e5a27';

const logo = fs.readFileSync(path.join(publicDir, 'brand/logo.svg'), 'utf8');
fs.writeFileSync(path.join(publicDir, 'favicon.svg'), logo);

// Phones cut icons into their own shape, so the green goes to the edges (no rounded tile).
const square = logo.replace(/ rx="116"/, '');
if (square === logo) throw new Error('logo.svg changed: the background has no rx="116" any more');

const draw = (svg, size) => sharp(Buffer.from(svg), { density: 300 }).resize(size, size);

/** `scale` keeps the book inside the circle that Android never cuts (80% of the width). */
async function icon(name, size, scale = 1) {
  const drawn = await draw(square, Math.round(size * scale)).toBuffer();
  await sharp({ create: { width: size, height: size, channels: 3, background: GREEN } })
    .composite([{ input: drawn, gravity: 'centre' }])
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toFile(path.join(publicDir, name));
  console.log(`${name} ${size}x${size}`);
}

await ico.sharpsToIco([draw(logo, 16), draw(logo, 32)], path.join(publicDir, 'favicon.ico'));
await icon('apple-touch-icon.png', 180);
await icon('icon-192.png', 192);
await icon('icon-512.png', 512);
await icon('icon-512-maskable.png', 512, 0.84);
