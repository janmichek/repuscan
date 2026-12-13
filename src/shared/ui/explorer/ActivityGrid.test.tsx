import { describe, expect, test } from 'vitest';
import { monthLabelsOf } from './activityMath';
import type { ActivityCell } from './activityMath';

function cell(date: string, count = 0): ActivityCell {
  return { day: 0, date, count, level: 0 };
}

describe('monthLabelsOf', () => {
  test('labels the week containing the first of the month', () => {
    const weeks: (ActivityCell | null)[][] = [
      [
        cell('2026-01-28'),
        cell('2026-01-29'),
        cell('2026-01-30'),
        cell('2026-01-31'),
        cell('2026-02-01'),
        cell('2026-02-02'),
        cell('2026-02-03'),
      ],
    ];

    expect(monthLabelsOf(weeks)).toEqual([{ col: 0, text: 'Feb' }]);
  });

  test('keeps every month of a full year, including empty ones', () => {
    const weeks: (ActivityCell | null)[][] = Array.from({ length: 53 }, (_, index) => [
      cell(`2026-${String(Math.min(12, Math.floor(index / 4.4) + 1)).padStart(2, '0')}-01`),
    ]);

    const labels = monthLabelsOf(weeks);

    expect(labels.length).toBeGreaterThan(1);
    expect(labels.at(-1)?.text).toBe('Dec');
  });
});
