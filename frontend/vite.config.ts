import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';
import { fileURLToPath } from 'url';
import { sitePlugin } from './scripts/site-plugin.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Addresses that open the app. Same list as the rewrites in vercel.json.
 * Workbox compares this with the path AND the query string ("/entries?type=income").
 */
const APP_PAGES = /^\/(login|register|home|entries|debts(\/[^/?]+)?|reports|settings)(\?|$)/;

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    sitePlugin(),
    VitePWA({
      registerType: 'prompt',

      // The only manifest. The plugin also writes its <link> into every page.
      manifest: {
        name: 'ሒሳብ መዝገብ (Hisab Mezgeb)',
        short_name: 'ሒሳብ መዝገብ',
        description: 'የሱቅ ገቢ፣ ወጪና ዕዳ በስልክ የሚመዘገብበት መዝገብ',
        id: '/',
        start_url: '/home',
        scope: '/',
        display: 'standalone',
        theme_color: '#2e5a27',
        background_color: '#f9f9f8',
        lang: 'am',
        icons: [
          {
            src: '/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: '/icon-512-maskable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
        shortcuts: [
          {
            name: 'ገቢ መዝግብ',
            url: '/entries?type=income',
            icons: [{ src: '/icon-192.png', sizes: '192x192' }],
          },
          {
            name: 'ዕዳዎች',
            url: '/debts',
            icons: [{ src: '/icon-192.png', sizes: '192x192' }],
          },
        ],
      },

      // Additional static assets to include in the precache that are not
      // matched by globPatterns (icons, favicons, brand assets).
      includeAssets: [
        'favicon.svg',
        'favicon.ico',
        'apple-touch-icon.png',
        'icon-192.png',
        'icon-512.png',
        'icon-512-maskable.png',
        'brand/logo.svg',
      ],

      workbox: {
        // Precache: built JS/CSS, the app shell and the fonts it can need.
        globPatterns: ['**/*.{js,css,woff2,svg,png,ico}', 'app.html'],
        // Public pages, preview images and letters nobody here writes stay out of the phone.
        globIgnores: ['**/landing-*', 'og-image*.png', '**/*-{cyrillic,vietnamese}*'],

        // The main index bundle is ~596 KB and the Ethiopic font is ~194 KB.
        // Set maximumFileSizeToCacheInBytes to 1 MB (1024 * 1024) to precache
        // the app shell bundle and all needed font subsets.
        maximumFileSizeToCacheInBytes: 1024 * 1024,

        // The app shell answers for the app's own addresses and nothing else, so the
        // landing page can never show up inside the app and unknown addresses get a real 404.
        navigateFallback: 'app.html',
        navigateFallbackAllowlist: [APP_PAGES],
        navigateFallbackDenylist: [
          /^\/api\//,
          /\.[a-zA-Z0-9]+$/, // deny anything with a file extension
        ],

        // Nothing is cached at runtime. All /api/ requests are NetworkOnly: money data and
        // customer names must NEVER sit in a cache that survives logout on a shared phone.
        runtimeCaching: [
          {
            urlPattern: /^.*\/api\/.*/i,
            handler: 'NetworkOnly',
          },
          {
            // Public pages always come from the network. Without internet the app opens instead.
            urlPattern: ({ request, url }) =>
              request.mode === 'navigate' && ['/', '/ti', '/en'].includes(url.pathname),
            handler: 'NetworkOnly',
            options: { precacheFallback: { fallbackURL: 'app.html' } },
          },
        ],
      },

      // Do NOT enable devOptions by default. Test with:
      //   npm run build && npm run preview
      devOptions: {
        enabled: false,
      },
    }),
  ],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  build: {
    rolldownOptions: {
      input: ['app.html', 'index.html', 'ti.html', 'en.html', '404.html'],
    },
  },
  server: { port: 5173 },
});
