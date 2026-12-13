import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

/**
 * A table wrapper that becomes a named keyboard region only when it actually
 * scrolls, and keeps a swipe cue above the header until the reader reaches the
 * end. The cue owns a fixed line so the table never jumps when it hides.
 */
export function TableWrap({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const node = ref.current;

    if (!node) return undefined;

    function sync() {
      if (!node) return;

      const over = node.scrollWidth > node.clientWidth + 1;

      setOverflow(over);
      setAtEnd(node.scrollLeft + node.clientWidth >= node.scrollWidth - 1);
    }

    sync();

    const observer = new ResizeObserver(sync);
    observer.observe(node);

    if (node.firstElementChild) observer.observe(node.firstElementChild);
    node.addEventListener('scroll', sync, { passive: true });

    const timers = [300, 1200].map((ms) => window.setTimeout(sync, ms));

    return () => {
      observer.disconnect();
      node.removeEventListener('scroll', sync);

      for (const timer of timers) window.clearTimeout(timer);
    };
  }, []);

  return (
    <div className="table-scroll">
      {overflow ? (
        <div className="table-scroll-head">
          <span className={`table-scroll-cue${atEnd ? ' is-end' : ''}`} aria-hidden="true">
            Swipe →
          </span>
        </div>
      ) : null}
      <div
        ref={ref}
        className="table-wrap"
        tabIndex={overflow ? 0 : undefined}
        role={overflow ? 'region' : undefined}
        aria-label={overflow ? 'Scrollable table' : undefined}
      >
        {children}
      </div>
    </div>
  );
}
