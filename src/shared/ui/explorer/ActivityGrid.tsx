import { useEffect, useMemo, useRef, useState } from 'react';
import { DAY, monthLabelsOf } from './activityMath';
import { formatDate } from '../../lib/explorer';
import type { ActivityCell } from './activityMath';
import { ActivityGridHead } from './ActivityGridHead';
import { ActivityGridLegend } from './ActivityGridLegend';
import { ActivityGridWeeks } from './ActivityGridWeeks';
import { visibleWeeks } from './activityWeeks';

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

function usePastTimes(times: number[], now: number): number[] {
  /* Key the filter on the newest reachable row, not the clock, so a tick without
     a newly reachable row leaves the per-day and year memos untouched. */
  const cutoff = times.reduce<number | undefined>(
    (latest, time) => (time <= now && (latest === undefined || time > latest) ? time : latest),
    undefined
  );

  return useMemo(
    () => (cutoff === undefined ? [] : times.filter((time) => time <= cutoff)),
    [times, cutoff]
  );
}

function useFollowLatestYear(years: number[], setPage: (page: number) => void): void {
  const latestYear = years[years.length - 1];
  const followedYear = useRef(latestYear);

  useEffect(() => {
    if (latestYear !== undefined && latestYear !== followedYear.current) setPage(years.length - 1);

    followedYear.current = latestYear;
  }, [latestYear, years.length, setPage]);
}

export function ActivityGrid({ times, label }: { times: number[]; label?: string }) {
  const now = useNow();
  const past = usePastTimes(times, now);

  const perDay = useMemo(() => {
    const map = new Map<number, number>();

    for (const time of past) {
      const day = Math.floor(time / DAY);
      map.set(day, (map.get(day) ?? 0) + 1);
    }

    return map;
  }, [past]);

  const years = useMemo(() => {
    const days = [...perDay.keys()];

    if (days.length === 0) return [];
    let firstDay = days[0] ?? 0;
    let lastDay = firstDay;

    for (const day of days) {
      if (day < firstDay) firstDay = day;

      if (day > lastDay) lastDay = day;
    }

    const first = new Date(firstDay * DAY * 1000).getUTCFullYear();
    const last = new Date(lastDay * DAY * 1000).getUTCFullYear();

    return Array.from({ length: last - first + 1 }, (_, index) => first + index);
  }, [perDay]);

  const [page, setPage] = useState(() => Math.max(0, years.length - 1));
  useFollowLatestYear(years, setPage);
  const current = Math.min(page, Math.max(0, years.length - 1));
  const year = years[current];
  const weeks = useMemo(() => (year === undefined ? [] : yearWeeks(year, perDay)), [year, perDay]);
  const visible = useMemo(() => visibleWeeks(weeks), [weeks]);
  const labels = useMemo(() => monthLabelsOf(visible), [visible]);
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

  const lastAt = past.reduce<number | undefined>(
    (latest, time) => (latest === undefined || time > latest ? time : latest),
    undefined
  );

  const recent30 = past.filter((time) => time >= now - 30 * DAY).length;

  return (
    <section className="panel activity">
      <ActivityGridHead
        year={year}
        years={years}
        page={current}
        total={total}
        label={label ?? 'Activity'}
        activeDays={activeDays}
        onChange={setPage}
      />
      {years.length > 0 ? (
        <>
          <div className="activity-body">
            <ActivityGridWeeks weeks={visible} year={year} labels={labels} scrollRef={gridRef} />
            <dl className="activity-facts">
              <div>
                <dt>Last 30 days</dt>
                <dd>{recent30}</dd>
              </div>
              <div>
                <dt>Last feedback</dt>
                <dd>{lastAt === undefined ? '—' : formatDate(lastAt)}</dd>
              </div>
            </dl>
          </div>
          <ActivityGridLegend />
        </>
      ) : null}
    </section>
  );
}
