import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, test } from 'vitest';
import { ColumnChart } from './ColumnChart';
import type { Column } from '../../lib/explorer/data/chartData';
import type { Series } from './palette';

afterEach(cleanup);

const series: Series[] = [
  { key: 'rating', label: 'scored rating', color: 'var(--chart-1)' },
  { key: 'other', label: 'not scored', color: 'var(--chart-other)' },
];

const columns: Column[] = [
  {
    label: '2026-01-01',
    segments: [{ key: 'rating', value: 1 }],
    title: '2026-01-01 · 1 feedback',
  },
  {
    label: '2026-01-02',
    segments: [
      { key: 'rating', value: 1 },
      { key: 'other', value: 1 },
    ],
    title: '2026-01-02 · 2 feedbacks',
  },
  {
    label: '2026-01-03',
    segments: [{ key: 'other', value: 2 }],
    title: '2026-01-03 · 2 feedbacks',
  },
];

describe('ColumnChart compact path', () => {
  test('stacks every series in the strip and draws the marker', () => {
    const { container } = render(
      <ColumnChart
        title="Feedback over time"
        columns={columns}
        series={series}
        marker={{ at: 50, label: 'mean' }}
      />
    );

    const strip = container.querySelector('.chart-strip');

    expect(strip).not.toBeNull();

    const bars = [...(strip?.querySelectorAll('.chart-strip-col') ?? [])];

    expect(bars).toHaveLength(columns.length);

    const segments = [...(bars[1]?.querySelectorAll('.chart-strip-seg') ?? [])];

    expect(segments).toHaveLength(2);
    expect(segments[0]?.getAttribute('style')).toContain('var(--chart-1)');
    expect(segments[1]?.getAttribute('style')).toContain('var(--chart-other)');
    expect(container.querySelector('.chart-strip-marker')).not.toBeNull();
  });
});
