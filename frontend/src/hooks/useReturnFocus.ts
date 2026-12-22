import { useRef } from 'react';

/**
 * Sheets here open from state, without a Radix trigger, so Radix does not know where to
 * put the focus when they close. Spread this on the content: it goes back to the button
 * that opened it.
 */
export function useReturnFocus() {
  const opener = useRef<HTMLElement | null>(null);
  return {
    onOpenAutoFocus: () => {
      opener.current = document.activeElement as HTMLElement | null;
    },
    onCloseAutoFocus: (event: Event) => {
      if (!opener.current?.isConnected) return;
      event.preventDefault();
      opener.current.focus({ preventScroll: true });
    },
  };
}
