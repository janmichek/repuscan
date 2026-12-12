export const DAY = 86400;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Sunday-first weekday labels, empty where GitHub leaves them blank. */
export const DAY_ROWS = [
  { key: 'sun', label: '' },
  { key: 'mon', label: 'Mon' },
  { key: 'tue', label: '' },
  { key: 'wed', label: 'Wed' },
  { key: 'thu', label: '' },
  { key: 'fri', label: 'Fri' },
  { key: 'sat', label: '' },
];

export type ActivityCell = { day: number; date: string; count: number; level: number };

export function cellTitle(cell: ActivityCell): string {
  return `${cell.date} · ${cell.count} feedback${cell.count === 1 ? '' : 's'}`;
}

export function monthLabelsOf(weeks: (ActivityCell | null)[][]): { col: number; text: string }[] {
  const labels: { col: number; text: string }[] = [];
  let lastMonth = '';

  weeks.forEach((week, col) => {
    // A week is named after the month whose first day falls inside it, not by
    // the date it happens to start on.
    const firstOfMonth = week.find((cell) => cell?.date.endsWith('-01'));
    const first = firstOfMonth ?? (col === 0 ? week.find((cell) => cell) : undefined);

    if (!first) return;
    const month = first.date.slice(5, 7);

    if (month !== lastMonth) {
      labels.push({ col, text: MONTHS[Number(month) - 1] ?? '' });
      lastMonth = month;
    }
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
