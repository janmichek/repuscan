import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useTablePage } from './useTablePage';

const rows = Array.from({ length: 30 }, (_, index) => index);

describe('useTablePage', () => {
  it('pages the rows while keeping the full total', () => {
    const { result } = renderHook(() => useTablePage(rows, 25));

    expect(result.current.page).toBe(0);
    expect(result.current.rows).toHaveLength(25);
    expect(result.current.total).toBe(30);
    expect(result.current.hasMore).toBe(true);
  });

  it('moves to the last page and reports the end', () => {
    const { result } = renderHook(() => useTablePage(rows, 25));

    act(() => result.current.goPage(1));

    expect(result.current.page).toBe(1);
    expect(result.current.rows).toEqual([25, 26, 27, 28, 29]);
    expect(result.current.hasMore).toBe(false);
  });

  it('clamps the asked page when the rows shrink', () => {
    const { result, rerender } = renderHook(
      ({ list }: { list: number[] }) => useTablePage(list, 25),
      { initialProps: { list: rows } }
    );

    act(() => result.current.goPage(3));
    rerender({ list: rows.slice(0, 10) });

    expect(result.current.page).toBe(0);
    expect(result.current.rows).toHaveLength(10);
  });

  it('changes the page size and returns to the first page', () => {
    const { result } = renderHook(() => useTablePage(rows, 10));

    act(() => result.current.goPage(1));
    act(() => result.current.setPageSize(25));

    expect(result.current.page).toBe(0);
    expect(result.current.pageSize).toBe(25);
    expect(result.current.rows).toHaveLength(25);
  });
});
