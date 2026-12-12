import { describe, expect, test } from 'vitest';
import { DAY, monthLabelsOf, visibleWeeks } from './activityMath';
import type { ActivityCell } from './activityMath';

function cell(date: string, count = 0): ActivityCell {
  return {
    day: Date.parse(`${date}T00:00:00Z`) / 1000 / DAY,
    date,
    count,
    level: count > 0 ? 1 : 0,
  };
}

function emptyWeek(): (ActivityCell | null)[] {
  return Array.from({ length: 7 }, () => null);
}

function weekOf(date: string, count = 1): (ActivityCell | null)[] {
  return [cell(date, count), ...emptyWeek().slice(1)];
}

describe('visibleWeeks', () => {
  test('keeps one quiet week on each side of the active span', () => {
    const weeks = Array.from({ length: 8 }, emptyWeek);

    weeks[4] = weekOf('2026-02-02');

    const visible = visibleWeeks(weeks);

    expect(visible).toHaveLength(3);
    expect(visible[1]?.[0]?.date).toBe('2026-02-02');
  });

  test('does not look before the start of the year', () => {
    const weeks = Array.from({ length: 8 }, emptyWeek);

    weeks[0] = weekOf('2026-01-01');
    weeks[3] = weekOf('2026-01-22');

    const visible = visibleWeeks(weeks);

    expect(visible).toHaveLength(5);
    expect(visible[0]?.[0]?.date).toBe('2026-01-01');
  });

  test('returns every week when nothing is active', () => {
    const weeks = Array.from({ length: 6 }, emptyWeek);

    expect(visibleWeeks(weeks)).toHaveLength(weeks.length);
  });
});

describe('monthLabelsOf', () => {
  test('labels the week that contains the first day of the month', () => {
    const weeks = [
      [
        cell('2026-01-29'),
        cell('2026-01-30'),
        cell('2026-01-31'),
        cell('2026-02-01'),
        cell('2026-02-02'),
        cell('2026-02-03'),
        cell('2026-02-04'),
      ],
      [
        cell('2026-02-05'),
        cell('2026-02-06'),
        cell('2026-02-07'),
        cell('2026-02-08'),
        cell('2026-02-09'),
        cell('2026-02-10'),
        cell('2026-02-11'),
      ],
      [
        cell('2026-02-26'),
        cell('2026-02-27'),
        cell('2026-02-28'),
        cell('2026-03-01'),
        cell('2026-03-02'),
        cell('2026-03-03'),
        cell('2026-03-04'),
      ],
    ];

    expect(monthLabelsOf(weeks)).toEqual([
      { col: 0, text: 'Feb' },
      { col: 2, text: 'Mar' },
    ]);
  });

  test('names the first visible month when its first day is off-screen', () => {
    const weeks = [
      [cell('2026-02-16'), cell('2026-02-17'), cell('2026-02-18')],
      [cell('2026-02-23'), cell('2026-02-24'), cell('2026-02-25')],
      [
        cell('2026-02-26'),
        cell('2026-02-27'),
        cell('2026-02-28'),
        cell('2026-03-01'),
        cell('2026-03-02'),
        cell('2026-03-03'),
        cell('2026-03-04'),
      ],
    ];

    expect(monthLabelsOf(weeks)).toEqual([
      { col: 0, text: 'Feb' },
      { col: 2, text: 'Mar' },
    ]);
  });
});
