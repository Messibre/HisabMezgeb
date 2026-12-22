import type { ReactNode } from 'react';

/**
 * Keeps the one main button of a long form within reach of the thumb: just above the tab
 * bar on a page, at the lower edge in a sheet. When the screen has little room (very large
 * text, or the keyboard is open) it moves out of the way and stays at the end of the form.
 */
export default function SaveBar({
  children,
  inSheet = false,
}: {
  children: ReactNode;
  inSheet?: boolean;
}) {
  return (
    <div
      className={`sticky z-20 bg-background py-3 ${
        inSheet
          ? '-mx-5 bottom-[min(0px,100dvh-34rem)] px-5 lg:-mx-6 lg:px-6'
          : '-mx-4 bottom-[min(var(--bottom-nav-height),100dvh-34rem)] px-4 lg:static lg:mx-0 lg:px-0'
      }`}
    >
      {children}
    </div>
  );
}
