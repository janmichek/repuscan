import { useMemo } from 'react';

export type ActivityDay = {
  /** Unix seconds at the start of the UTC day. */
  day: number;
  count: number;
};

/** Keep only rows that are reachable now, without re-running the memo on every clock tick. */
export function usePastTimes(times: number[], now: number): number[] {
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

/** Keep only daily buckets that are reachable now, keyed like `usePastTimes`. */
export function usePastDays(days: readonly ActivityDay[], now: number): readonly ActivityDay[] {
  const cutoff = days.reduce<number | undefined>(
    (latest, entry) =>
      entry.day <= now && (latest === undefined || entry.day > latest) ? entry.day : latest,
    undefined
  );

  return useMemo(
    () => (cutoff === undefined ? [] : days.filter((entry) => entry.day <= cutoff)),
    [days, cutoff]
  );
}
