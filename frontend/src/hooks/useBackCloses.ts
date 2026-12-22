import { useEffect, useRef } from 'react';

/**
 * The phone's Back button closes the open sheet or question instead of leaving the page.
 *
 * Each open one adds a step to the browser history, numbered by `sheetDepth`. Going back
 * takes a step away and closes what belonged to it. When it is closed in another way, the
 * step is removed a moment later, or skipped if another page was opened on top of it.
 */
type Closer = { current: () => void };

const open: Closer[] = [];
let listening = false;
/** The next step back comes from here, not from the Back button. */
let dropping = false;

const depth = () => (window.history.state as { sheetDepth?: number } | null)?.sheetDepth ?? 0;

function dropUnusedSteps() {
  const unused = depth() - open.length;
  if (unused <= 0) return;
  dropping = true;
  window.history.go(-unused);
}

function addStep() {
  window.history.pushState(
    { ...(window.history.state as object | null), sheetDepth: depth() + 1 },
    ''
  );
}

function handleBack() {
  const left = depth();
  if (dropping) {
    dropping = false;
    // Another sheet opened in the meantime and needs a step of its own.
    if (left < open.length) addStep();
    return;
  }
  if (left > open.length) dropUnusedSteps();
  else for (const closer of open.slice(left).reverse()) closer.current();
}

/** `close` may return false to stay open, for example while something is being deleted. */
export function useBackCloses(isOpen: boolean, close: () => void | false) {
  const latest = useRef(close);
  useEffect(() => {
    latest.current = close;
  });

  useEffect(() => {
    if (!isOpen) return;
    if (!listening) {
      window.addEventListener('popstate', handleBack);
      listening = true;
    }
    const closer: Closer = {
      current: () => {
        if (latest.current() === false) addStep();
      },
    };
    open.push(closer);
    if (depth() < open.length) addStep();
    return () => {
      open.splice(open.indexOf(closer), 1);
      // Later, so a page opened by the same tap comes first.
      setTimeout(dropUnusedSteps, 100);
    };
  }, [isOpen]);
}
