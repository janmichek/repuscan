import { describe, expect, test } from 'vitest';
import { monthLabelsOf, visibleWeeks } from './activityWeeks';
import type { ActivityCell } from './activityMath';

function cell(date: string, count = 0): ActivityCell {
  return { day: 0, date, count, level: 0 };
}

describe('visibleWeeks', () => {
  test('trims empty edge weeks but keeps one quiet week on each side', () => {
    const weeks: (ActivityCell | null)[][] = [
      [],
      [],
      [cell('2026-01-05', 1)],
      [],
      [cell('2026-01-12', 1)],
      [],
      [],
      [],
    ];

    expect(visibleWeeks(weeks)).toEqual(weeks.slice(1, 6));
  });
});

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
});
