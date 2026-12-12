import { MONTHS } from './activityMath';
import type { ActivityCell } from './activityMath';

/** Month labels for every week of the year; the pager switches whole years. */
export function monthLabelsOf(weeks: (ActivityCell | null)[][]): { col: number; text: string }[] {
  const labels: { col: number; text: string }[] = [];

  weeks.forEach((week, col) => {
    const first = week.find((cell) => cell && cell.date.endsWith('-01'));

    if (!first) return;
    labels.push({ col, text: MONTHS[Number(first.date.slice(5, 7)) - 1] ?? '' });
  });

  return labels;
}

/** Keep the grid on the weeks that hold data, with one quiet week on each side. */
export function visibleWeeks(weeks: (ActivityCell | null)[][]): (ActivityCell | null)[][] {
  const first = weeks.findIndex((week) => week.some((cell) => cell && cell.count > 0));

  if (first === -1) return weeks;

  let last = weeks.length - 1;

  while (last > first && !weeks[last]?.some((cell) => cell && cell.count > 0)) last--;

  return weeks.slice(Math.max(0, first - 1), Math.min(weeks.length, last + 2));
}
