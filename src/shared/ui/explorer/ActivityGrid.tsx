import { useEffect, useMemo, useRef, useState } from 'react';
import { DAY, monthLabelsOf } from './activityMath';
import type { ActivityCell } from './activityMath';
import { ActivityGridFacts } from './ActivityGridFacts';
import { ActivityGridHead } from './ActivityGridHead';
import { ActivityGridLegend } from './ActivityGridLegend';
import { ActivityGridWeeks } from './ActivityGridWeeks';
import { usePastDays, usePastTimes } from './activityPast';
import type { ActivityDay } from './activityPast';

const EMPTY_TIMES: number[] = [];
const EMPTY_DAYS: ActivityDay[] = [];

function yearWeeks(year: number, perDay: Map<number, number>): (ActivityCell | null)[][] {
  const start = Date.UTC(year, 0, 1) / 1000 / DAY;
  const end = Date.UTC(year + 1, 0, 1) / 1000 / DAY;
  const startWeekday = new Date(start * DAY * 1000).getUTCDay();
  const cells: (ActivityCell | null)[] = Array.from({ length: startWeekday }, () => null);
  const counts: number[] = [];

  for (let day = start; day < end; day++) {
    const count = perDay.get(day) ?? 0;
    counts.push(count);
    cells.push({
      day,
      date: new Date(day * DAY * 1000).toISOString().slice(0, 10),
      count,
      level: 0,
    });
  }

  const max = Math.max(0, ...counts);

  for (const cell of cells) {
    if (cell && cell.count > 0)
      cell.level = Math.min(4, Math.max(1, Math.ceil((cell.count / max) * 4)));
  }

  while (cells.length % 7 !== 0) cells.push(null);
  const out: (ActivityCell | null)[][] = [];

  for (let i = 0; i < cells.length; i += 7) out.push(cells.slice(i, i + 7));

  return out;
}

function useNow(intervalMs = 60_000): number {
  const [now, setNow] = useState(() => Date.now() / 1000);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now() / 1000), intervalMs);

    return () => window.clearInterval(timer);
  }, [intervalMs]);

  return now;
}

function useYearScroll(year: number | undefined) {
  const ref = useRef<HTMLDivElement>(null);

  /* Phones open the current year on the latest weeks; wider screens start in January. */
  useEffect(() => {
    const node = ref.current;

    if (!node) return;

    const latest =
      year === new Date().getUTCFullYear() && window.matchMedia('(max-width: 560px)').matches;

    node.scrollLeft = latest ? node.scrollWidth : 0;
  }, [year]);

  return ref;
}

function useDisplayedYear(years: number[]) {
  const latestYear = years[years.length - 1];

  const [selection, setSelection] = useState<{ year: number; follow: boolean } | undefined>(
    undefined
  );

  const selected =
    selection !== undefined && years.includes(selection.year) ? selection : undefined;

  const year = selected === undefined || selected.follow ? latestYear : selected.year;

  return {
    year,
    index: year === undefined ? 0 : Math.max(0, years.indexOf(year)),
    select: (index: number) => {
      const picked = years[index];

      if (picked !== undefined) setSelection({ year: picked, follow: index === years.length - 1 });
    },
  };
}

function toPerDay(times: number[], daily: readonly ActivityDay[]): Map<number, number> {
  const map = new Map<number, number>();

  for (const time of times) {
    const day = Math.floor(time / DAY);
    map.set(day, (map.get(day) ?? 0) + 1);
  }

  for (const entry of daily) {
    const day = Math.floor(entry.day / DAY);
    map.set(day, (map.get(day) ?? 0) + entry.count);
  }

  return map;
}

function yearsOf(perDay: Map<number, number>): number[] {
  const dayKeys = [...perDay.keys()];

  if (dayKeys.length === 0) return [];
  let firstDay = dayKeys[0] ?? 0;
  let lastDay = firstDay;

  for (const day of dayKeys) {
    if (day < firstDay) firstDay = day;

    if (day > lastDay) lastDay = day;
  }

  const first = new Date(firstDay * DAY * 1000).getUTCFullYear();
  const last = new Date(lastDay * DAY * 1000).getUTCFullYear();

  return Array.from({ length: last - first + 1 }, (_, index) => first + index);
}

type Props = {
  /** Unix seconds of each dated feedback row. */
  times?: number[];
  /** Per-day counts, for a source that aggregates rows before sending them. */
  daily?: readonly ActivityDay[];
  /** Unix seconds of the newest dated row, when the source knows it exactly. */
  lastAt?: number | undefined;
  label?: string;
};

export function ActivityGrid({
  times = EMPTY_TIMES,
  daily = EMPTY_DAYS,
  lastAt: knownLastAt,
  label,
}: Props) {
  const now = useNow();
  const past = usePastTimes(times, now);
  const pastDays = usePastDays(daily, now);
  const perDay = useMemo(() => toPerDay(past, pastDays), [past, pastDays]);
  const years = useMemo(() => yearsOf(perDay), [perDay]);
  const { year, index: current, select } = useDisplayedYear(years);
  const weeks = useMemo(() => (year === undefined ? [] : yearWeeks(year, perDay)), [year, perDay]);
  const labels = useMemo(() => monthLabelsOf(weeks), [weeks]);
  const gridRef = useYearScroll(year);

  const total = useMemo(() => {
    if (year === undefined) return 0;
    let count = 0;

    for (const [day, value] of perDay) {
      if (new Date(day * DAY * 1000).getUTCFullYear() === year) count += value;
    }

    return count;
  }, [perDay, year]);

  const activeDays = weeks.flat().filter((cell) => cell && cell.count > 0).length;

  const latestTime = past.reduce<number | undefined>(
    (latest, time) => (latest === undefined || time > latest ? time : latest),
    undefined
  );

  const latestDay = pastDays.reduce<number | undefined>(
    (latest, entry) => (latest === undefined || entry.day > latest ? entry.day : latest),
    undefined
  );

  const lastAt =
    knownLastAt !== undefined && knownLastAt <= now ? knownLastAt : (latestTime ?? latestDay);

  const recent30 =
    past.filter((time) => time >= now - 30 * DAY).length +
    /* A day bucket starts at UTC midnight, so keep it when any part of it is inside the window. */
    pastDays.reduce((sum, entry) => sum + (entry.day + DAY > now - 30 * DAY ? entry.count : 0), 0);

  return (
    <section className="panel tab-panel activity">
      <ActivityGridHead
        year={year}
        years={years}
        page={current}
        label={label ?? 'Activity'}
        onChange={select}
      />
      {years.length > 0 ? (
        <>
          <div className="activity-body">
            <ActivityGridWeeks weeks={weeks} year={year} labels={labels} scrollRef={gridRef} />
            <ActivityGridFacts
              year={year}
              total={total}
              activeDays={activeDays}
              recent30={recent30}
              lastAt={lastAt}
            />
          </div>
          <ActivityGridLegend />
        </>
      ) : null}
    </section>
  );
}
