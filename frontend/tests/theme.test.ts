import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { darkTokens, lightTokens } from '@/styles/tokens';

const here = path.dirname(fileURLToPath(import.meta.url));
const cssContent = fs.readFileSync(path.resolve(here, '../src/styles/globals.css'), 'utf-8');

const block = (selector: string) => {
  const start = cssContent.indexOf(`\n${selector} {`);
  expect(start, selector).toBeGreaterThan(-1);
  return cssContent.slice(start, cssContent.indexOf('\n}', start));
};
const kebab = (name: string) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

describe('Theme design tokens and fonts', () => {
  // tokens.ts is what the contrast tests measure, so the CSS must say the same.
  it.each([
    [':root', lightTokens],
    ['.dark', darkTokens],
  ] as const)('%s uses exactly the colours in tokens.ts', (selector, palette) => {
    const css = block(selector);
    for (const [name, value] of Object.entries(palette)) {
      expect(css).toContain(`--${kebab(name)}: ${value};`);
    }
  });

  it('bundles its fonts, with Ethiopic, and never calls the Google Fonts CDN', () => {
    expect(cssContent).toContain('@fontsource-variable/geist');
    expect(cssContent).toContain('@fontsource-variable/noto-sans-ethiopic');
    const indexContent = fs.readFileSync(path.resolve(here, '../index.html'), 'utf-8');
    expect(indexContent).not.toContain('fonts.googleapis.com');
  });

  it('defines layout sizes for header, bottom nav and touch target', () => {
    expect(cssContent).toContain('--header-height: 64px');
    expect(cssContent).toContain('--bottom-nav-height:');
    expect(cssContent).toContain('--touch-target: 48px');
  });
});
