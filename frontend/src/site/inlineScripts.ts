/**
 * Small scripts that must run before the first paint, so they are written into the
 * HTML as text. NOTE: a Content-Security-Policy added later needs their hashes.
 */

/** Puts the saved or system theme on <html>. Same rules as src/store/theme.store.ts. */
export const THEME_SCRIPT = `
(function () {
  try {
    var raw = localStorage.getItem('hisab-theme');
    var mode = (raw && JSON.parse(raw).state.mode) || 'system';
    var dark = mode === 'dark' || (mode === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
    if (mode !== 'system') {
      document.querySelectorAll('meta[name="theme-color"]').forEach(function (tag) {
        tag.removeAttribute('media');
        tag.content = dark ? '#111411' : '#f9f9f8';
      });
    }
  } catch (e) {
    // Storage can be blocked: the page stays light.
  }
})();`;

/** Sends a visitor with a saved account to the app before the landing page is drawn. */
export const OPEN_APP_SCRIPT = `
(function () {
  try {
    var saved = JSON.parse(localStorage.getItem('hisab-auth'));
    if (saved && saved.state && saved.state.account) {
      document.documentElement.style.display = 'none';
      location.replace('/home');
    }
  } catch (e) {
    // No readable account: show the landing page.
  }
})();`;
