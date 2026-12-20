import { act, cleanup, fireEvent, render, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { DAY, monthLabelsOf } from './activityMath';
import type { ActivityCell } from './activityMath';
import { ActivityGrid } from './ActivityGrid';
import { usePastTimes } from './activityPast';

function cell(date: string, count = 0): ActivityCell {
  return { day: 0, date, count, level: 0 };
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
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

  test('keeps every month of a full year, including empty ones', () => {
    const weeks: (ActivityCell | null)[][] = Array.from({ length: 53 }, (_, index) => [
      cell(`2026-${String(Math.min(12, Math.floor(index / 4.4) + 1)).padStart(2, '0')}-01`),
    ]);

    const labels = monthLabelsOf(weeks);

    expect(labels.length).toBeGreaterThan(1);
    expect(labels.at(-1)?.text).toBe('Dec');
  });
});

function factsOf(container: HTMLElement): string[] {
  return [...container.querySelectorAll('.activity-facts > div')].map(
    (item) => `${item.querySelector('dt')?.textContent} ${item.querySelector('dd')?.textContent}`
  );
}

describe('ActivityGrid future rows', () => {
  const now = Date.UTC(2026, 5, 15, 12) / 1000;

  test('excludes future feedback from the totals, year and active days', () => {
    vi.useFakeTimers();
    vi.setSystemTime(now * 1000);

    const past = Date.UTC(2026, 5, 10) / 1000;
    const future = Date.UTC(2027, 0, 1) / 1000;
    const { container } = render(<ActivityGrid times={[past, future]} />);

    const facts = factsOf(container);

    expect(facts).toContain('Feedback in 2026 1');
    expect(facts).toContain('Active days 1');
    expect(facts).toContain('Last feedback 2026-06-10');
    expect(facts).toContain('Last 30 days 1');
    expect(container.querySelector('.year')?.textContent).toBe('2026');
    expect(container.querySelector('[aria-label^="2027"]')).toBeNull();
  });

  test('picks up feedback when the 60s clock tick reaches it', () => {
    vi.useFakeTimers();
    vi.setSystemTime(now * 1000);

    const future = now + 30;
    const { container } = render(<ActivityGrid times={[future]} />);

    expect(container.textContent).toContain('No dated feedback yet.');

    act(() => {
      vi.advanceTimersByTime(60_000);
    });

    expect(factsOf(container)).toContain('Feedback in 2026 1');
    expect(factsOf(container)).toContain('Last feedback 2026-06-15');
  });

  test('follows a newly reachable year when the clock tick crosses it', () => {
    vi.useFakeTimers();
    vi.setSystemTime(Date.UTC(2027, 11, 31, 23, 59, 30));

    const past = Date.UTC(2027, 11, 30) / 1000;
    const future = Date.UTC(2028, 0, 1, 0, 0, 10) / 1000;
    const { container } = render(<ActivityGrid times={[past, future]} />);

    expect(container.querySelector('.year')?.textContent).toBe('2027');

    act(() => {
      vi.advanceTimersByTime(60_000);
    });

    expect(container.querySelector('.year')?.textContent).toBe('2028');
    expect(factsOf(container)).toContain('Feedback in 2028 1');
  });

  test('follows a newly reachable year when the times prop gains one', () => {
    vi.useFakeTimers();
    vi.setSystemTime(Date.UTC(2027, 5, 15));

    const first = Date.UTC(2026, 5, 10) / 1000;
    const second = Date.UTC(2027, 5, 10) / 1000;
    const { container, rerender } = render(<ActivityGrid times={[first]} />);

    expect(container.querySelector('.year')?.textContent).toBe('2026');

    rerender(<ActivityGrid times={[first, second]} />);

    expect(container.querySelector('.year')?.textContent).toBe('2027');
  });

  test('does not move a reader who paged away from the latest year', () => {
    vi.useFakeTimers();
    vi.setSystemTime(Date.UTC(2028, 5, 15));

    const first = Date.UTC(2026, 5, 10) / 1000;
    const second = Date.UTC(2027, 5, 10) / 1000;
    const third = Date.UTC(2028, 5, 10) / 1000;
    const { container, rerender } = render(<ActivityGrid times={[first, second]} />);

    const previous = container.querySelector('[aria-label="Previous year"]');

    if (!previous) throw new Error('previous year button not rendered');

    fireEvent.click(previous);

    expect(container.querySelector('.year')?.textContent).toBe('2026');

    rerender(<ActivityGrid times={[first, second, third]} />);

    expect(container.querySelector('.year')?.textContent).toBe('2026');
  });

  test('keeps the same year when an older row shifts the page index', () => {
    vi.useFakeTimers();
    vi.setSystemTime(Date.UTC(2026, 5, 15));

    const older = Date.UTC(2024, 5, 10) / 1000;
    const first = Date.UTC(2025, 5, 10) / 1000;
    const second = Date.UTC(2026, 5, 10) / 1000;
    const { container, rerender } = render(<ActivityGrid times={[first, second]} />);

    expect(container.querySelector('.year')?.textContent).toBe('2026');

    rerender(<ActivityGrid times={[older, first, second]} />);

    expect(container.querySelector('.year')?.textContent).toBe('2026');
  });

  test('counts a row exactly 30 days old but not one second older', () => {
    vi.useFakeTimers();
    vi.setSystemTime(now * 1000);

    const boundary = now - 30 * DAY;
    const { container } = render(<ActivityGrid times={[boundary, boundary - 1]} />);

    const facts = [...container.querySelectorAll('.activity-facts > div')].map(
      (item) => item.textContent
    );

    expect(facts).toContain('Last 30 days1');
  });
});

describe('ActivityGrid daily counts', () => {
  const now = Date.UTC(2026, 5, 15, 12) / 1000;

  test('plots pre-aggregated days and keeps the exact newest timestamp', () => {
    vi.useFakeTimers();
    vi.setSystemTime(now * 1000);

    const day = Math.floor((now - 2 * 86400) / 86400) * 86400;
    const futureDay = Math.floor((now + 2 * 86400) / 86400) * 86400;

    const { container } = render(
      <ActivityGrid
        daily={[
          { day, count: 4 },
          { day: futureDay, count: 9 },
        ]}
        lastAt={now - 3600}
      />
    );

    const facts = factsOf(container);

    expect(facts).toContain('Feedback in 2026 4');
    expect(facts).toContain('Active days 1');
    expect(facts).toContain('Last 30 days 4');
    expect(facts).toContain('Last feedback 2026-06-15');
  });

  test('counts the boundary day bucket that straddles the 30-day cutoff', () => {
    vi.useFakeTimers();
    vi.setSystemTime(now * 1000);

    const boundaryDay = Math.floor((now - 30 * 86400) / 86400) * 86400;
    const { container } = render(<ActivityGrid daily={[{ day: boundaryDay, count: 3 }]} />);

    expect(factsOf(container)).toContain('Last 30 days 3');
  });
});

describe('usePastTimes', () => {
  test('keeps the filtered array stable when the clock ticks with no newly reachable row', () => {
    const times = [Date.UTC(2026, 5, 10) / 1000, Date.UTC(2027, 0, 1) / 1000];
    const now = Date.UTC(2026, 5, 15) / 1000;

    const { result, rerender } = renderHook(({ clock }) => usePastTimes(times, clock), {
      initialProps: { clock: now },
    });

    const first = result.current;

    rerender({ clock: now + 60 });

    expect(result.current).toBe(first);
  });
});
