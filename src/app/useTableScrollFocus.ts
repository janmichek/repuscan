import { useEffect } from 'react';

/**
 * A table wrapper only becomes a keyboard stop when it actually scrolls.
 * Otherwise every non-overflowing table would add a meaningless focus stop.
 */
export function useTableScrollFocus(resetKey: string) {
  useEffect(() => {
    if (!resetKey) return undefined;

    function sync() {
      for (const node of document.querySelectorAll<HTMLElement>('.table-wrap')) {
        if (node.scrollWidth > node.clientWidth + 1) {
          node.tabIndex = 0;
          node.setAttribute('role', 'region');
          node.setAttribute('aria-label', 'Scrollable table');
        } else {
          node.removeAttribute('tabindex');
          node.removeAttribute('role');
          node.removeAttribute('aria-label');
        }
      }
    }

    sync();

    const timers = [150, 600, 1500].map((ms) => window.setTimeout(sync, ms));
    const observer = new ResizeObserver(sync);

    for (const node of document.querySelectorAll<HTMLElement>('.table-wrap'))
      observer.observe(node);

    return () => {
      for (const timer of timers) window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [resetKey]);
}
