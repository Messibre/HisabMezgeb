import { useRef } from 'react';

/**
 * Sheets here open from state, without a Radix trigger, so Radix does not know where to
 * put the focus when they close. It goes back to the button that opened it, or to the
 * page title when that button is gone, for example after its entry was deleted.
 *
 * On opening, the focus moves into the sheet: to the field marked `data-first-field`, or
 * to the sheet itself, so no keyboard pops up when there is nothing to type.
 */
export function useReturnFocus() {
  const opener = useRef<HTMLElement | null>(null);
  const rememberOpener = () => {
    opener.current = document.activeElement as HTMLElement | null;
  };
  return {
    rememberOpener,
    onOpenAutoFocus: (event: Event) => {
      rememberOpener();
      event.preventDefault();
      const sheet = event.currentTarget as HTMLElement | null;
      (sheet?.querySelector<HTMLElement>('[data-first-field]') ?? sheet)?.focus();
    },
    onCloseAutoFocus: (event: Event) => {
      event.preventDefault();
      const back = opener.current;
      if (back?.isConnected && back !== document.body) {
        back.focus({ preventScroll: true });
        return;
      }
      const title = document.querySelector<HTMLElement>('main h1, h1');
      title?.setAttribute('tabindex', '-1');
      title?.focus({ preventScroll: true });
    },
  };
}
