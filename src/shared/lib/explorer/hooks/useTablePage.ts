import { useState } from 'react';

/**
 * Client-side paging for the reviewer tabs: the rows are all in memory (the
 * stats need them), so the table shows one page while the totals stay full.
 */
export function useTablePage<T>(rows: readonly T[], initialPageSize: number) {
  const [asked, setAsked] = useState(0);
  const [pageSize, setSize] = useState(initialPageSize);
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const page = Math.min(asked, pages - 1);
  const start = page * pageSize;

  function setPageSize(next: number) {
    setSize(next);
    setAsked(0);
  }

  return {
    rows: rows.slice(start, start + pageSize),
    page,
    pageSize,
    total: rows.length,
    hasMore: start + pageSize < rows.length,
    goPage: setAsked,
    setPageSize,
    resetPage: () => setAsked(0),
  };
}
