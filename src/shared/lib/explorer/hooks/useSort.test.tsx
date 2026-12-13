import { act, renderHook } from '@testing-library/react';
import { expect, test } from 'vitest';
import { useSort } from './useSort';

type Row = { id: string; weight: number; flags: number };

const rows: Row[] = [
  { id: 'clean', weight: 1, flags: 0 },
  { id: 'flagged', weight: 1, flags: 2 },
  { id: 'low', weight: 0.5, flags: 0 },
  { id: 'one-flag', weight: 1, flags: 1 },
];

const columns = [
  {
    key: 'weight',
    value: (row: Row) => row.weight,
    numeric: true,
    defaultDir: 'asc' as const,
    tiebreak: (row: Row) => -row.flags,
  },
];

test('authenticity starts ascending and breaks equal weights by flags', () => {
  const { result } = renderHook(() => useSort(rows, columns));

  act(() => result.current.toggle('weight'));

  expect(result.current.key).toBe('weight');
  expect(result.current.dir).toBe('asc');
  expect(result.current.sorted.map((row) => row.id)).toEqual([
    'low',
    'flagged',
    'one-flag',
    'clean',
  ]);

  act(() => result.current.toggle('weight'));

  expect(result.current.dir).toBe('desc');
  expect(result.current.sorted.map((row) => row.id)).toEqual([
    'clean',
    'one-flag',
    'flagged',
    'low',
  ]);
});
