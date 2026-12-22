import type { ReactNode } from 'react';

/**
 * Keeps the one main button of a long form within reach of the thumb, just above the
 * tab bar. On short screens (or very large text) it stays in the flow instead.
 */
export default function SaveBar({ children }: { children: ReactNode }) {
  return (
    <div className="-mx-4 bg-background px-4 py-3 [@media(min-height:34rem)]:sticky [@media(min-height:34rem)]:bottom-[var(--bottom-nav-height)] [@media(min-height:34rem)]:z-20 lg:static! lg:mx-0 lg:px-0">
      {children}
    </div>
  );
}
