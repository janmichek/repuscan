import { useMemo } from 'react';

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
