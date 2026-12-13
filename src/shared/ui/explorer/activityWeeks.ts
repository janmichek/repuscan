import type { ActivityCell } from './activityMath';

/** Keep the grid on the weeks that hold data, with one quiet week on each side. */
export function visibleWeeks(weeks: (ActivityCell | null)[][]): (ActivityCell | null)[][] {
  const first = weeks.findIndex((week) => week.some((cell) => cell && cell.count > 0));

  if (first === -1) return weeks;

  let last = weeks.length - 1;

  while (last > first && !weeks[last]?.some((cell) => cell && cell.count > 0)) last--;

  return weeks.slice(Math.max(0, first - 1), Math.min(weeks.length, last + 2));
}
