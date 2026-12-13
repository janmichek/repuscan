import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

/**
 * A table wrapper that becomes a named keyboard region only when it actually
 * scrolls.
 */
export function TableWrap({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);

  useEffect(() => {
    const node = ref.current;

    if (!node) return undefined;

    function sync() {
      if (!node) return;

      setOverflow(node.scrollWidth > node.clientWidth + 1);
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
    <div
      ref={ref}
      className="table-wrap"
      tabIndex={overflow ? 0 : undefined}
      role={overflow ? 'region' : undefined}
      aria-label={overflow ? 'Scrollable table' : undefined}
    >
      {children}
    </div>
  );
}
