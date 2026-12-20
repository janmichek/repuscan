import { useEffect } from 'react';

const SUFFIX = ' · repuscan';

/** Sets a page-specific browser title while the calling view is mounted. */
export function useDocumentTitle(title: string): void {
  useEffect(() => {
    const previous = document.title;
    document.title = `${title}${SUFFIX}`;

    return () => {
      document.title = previous;
    };
  }, [title]);
}
