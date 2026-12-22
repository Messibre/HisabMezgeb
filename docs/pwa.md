# Progressive Web App (PWA) Architecture & Deployment Guide

This document specifies the offline and caching behavior, hosting headers, domain architecture, and testing procedures for the **Hisab Mezgeb** frontend PWA.

---

## 1. Security & Correctness Rules

1. **Static-Only Service Worker Caching**:
   - The service worker caches **only** static assets: the app shell (`app.html`), CSS, JavaScript, icons, favicons, brand graphics, and local webfonts.
   - **NEVER CACHE API DATA**: All requests matching `/api/` are strictly configured with Workbox `NetworkOnly` and are excluded from navigation fallbacks. Money figures, customer debts, and personally identifiable information must **never** sit in browser Cache Storage where they could survive a logout or be exposed on a shared mobile phone.
   - Dynamic and offline mutations are queued in the app's isolated IndexedDB storage (`HisabMezgebOffline`), which the client code controls, synchronizes, and clears on account switch.

2. **App Shell Fallback**:
   - `app.html` answers for `/login`, `/register`, `/home`, `/entries`, `/debts`, `/debts/<id>`, `/reports` and `/settings`, also with a query string, and for nothing else (`navigateFallbackAllowlist`).
   - The landing pages (`/`, `/ti`, `/en`) are never cached. They come from the network. Without internet the app opens at these addresses instead and goes to `/home`.
   - An unknown address goes to the network and gets the real 404 page.

3. **Safe Updates**:
   - Registration type is `registerType: 'prompt'`.
   - The app **never** reloads automatically on finding an update, which would cause data loss in the middle of typing an entry or debt transaction.
   - A global `useDirtyStore` flag tracks unsaved form input. While `isDirty === true`, the update notification is deferred.
   - Tapping "Update" triggers `messageSkipWaiting()` and activates the new worker with a clean reload.

4. **Periodic Update Checks**:
   - The registration checks for updates proactive on foreground return (`visibilitychange`) and every 60 minutes while active.

5. **Platform Constraints**:
   - The service worker is disabled in Capacitor environments (`'Capacitor' in window`) and during Vite dev server sessions (`import.meta.env.PROD === false`).

---

## 2. Hosting Rules

`frontend/vercel.json` is the only place for redirects, rewrites and headers. `npm run dev` and `npm run preview` apply the same file.

| Files | `Cache-Control` | Set by |
|---|---|---|
| `/assets/*` (name contains a content hash) | `public, max-age=31536000, immutable` | `vercel.json` |
| `/sw.js`, `/manifest.webmanifest`, HTML, icons | `public, max-age=0, must-revalidate` | Vercel's default. Confirm it on the deployed site. |

Another host needs the same rules: the app addresses serve `app.html`, `/ti` and `/en` serve their own files, and everything unknown returns `404.html` with status 404. Never send unknown addresses to `index.html`, because that is the landing page.

### Updating from the version before the landing page was separate

Older installs have `index.html` in their cache and keep showing it until the person taps "Update". The new worker then removes the old files and `app.html` takes over. This was tested from commit `f1b24f5`, from `/home` and from `/`.

---

## 3. Production Architecture: Cross-Domain API

In production environments, the frontend web app and backend API are hosted on separate domains/subdomains (e.g. `app.hisabmezgeb.com` vs `api.hisabmezgeb.com`).

- **Cross-Origin Credentials**: Requests use `withCredentials: true` with strict CORS `Access-Control-Allow-Origin` set to the exact frontend origin.
- **Development Warning**: A dev-time check in `src/main.tsx` inspects `VITE_API_URL` against `window.location.origin` and emits a console warning if origins differ, alerting developers to verify CORS headers and secure cookie credentials during local multi-service testing.

---

## 4. Local Testing & Verification Checklist

To test PWA behaviors locally, avoid `npm run dev` (since service worker registration is disabled in dev). Build and preview the production bundle:

```bash
npm run build
npm run preview
```

### Manual Verification Checklist (Chrome DevTools)
1. **Application > Manifest**:
   - Verify name ("ሒሳብ መዝገብ (Hisab Mezgeb)"), short_name ("ሒሳብ መዝገብ"), and `start_url` (`/home`).
   - Check icon resolutions: 192x192, 512x512, and 512x512 maskable preview.
   - Confirm theme_color (`#2e5a27`) and background_color (`#f9f9f8`).
2. **Application > Service Workers**:
   - Verify `sw.js` activates and controls the page.
   - Toggle "Offline" checkbox in DevTools Network tab.
   - Open `/home` and `/`: both show the app, never the landing page.
3. **Application > Cache Storage**:
   - Verify caches contain solely static JS, CSS, `app.html`, fonts (noto-sans-ethiopic, geist), and icons. No `index.html` and no `landing-*` file.
   - Confirm **zero** `/api/` entries exist in Cache Storage.
4. **Update Flow**:
   - Make a minor visual change in `HomePage.tsx`.
   - Run `npm run build` again and refresh the preview tab.
   - Verify the update banner appears ("New version available — Update").
   - Open an entry form and simulate `isDirty === true`: verify the banner is deferred until the form is dismissed.
   - Tap "Update": verify the page updates and reloads.
