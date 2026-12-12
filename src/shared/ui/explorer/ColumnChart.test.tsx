import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import type { Column } from '../../lib/explorer/data/chartData';
import { ColumnChart } from './ColumnChart';

beforeAll(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
      unobserve() {}
    }
  );
});

afterEach(cleanup);

const columns: Column[] = Array.from({ length: 7 }, (_, index) => ({
  label: `day-${index + 1}`,
  title: `Day ${index + 1}`,
  segments: [
    { key: 'rating', value: 1 },
    { key: 'other', value: 1 },
  ],
}));

const series = [
  { key: 'rating', label: 'scored rating', color: 'rgb(1, 2, 3)' },
  { key: 'other', label: 'not scored', color: 'rgb(4, 5, 6)' },
];

describe('ColumnChart compact strip', () => {
  test('keeps the series breakdown and the marker', () => {
    const { container } = render(
      <ColumnChart
        title="Small series"
        columns={columns}
        series={series}
        marker={{ at: 1, label: 'average' }}
      />
    );

    const strip = container.querySelector('.chart-strip');
    const segments = container.querySelectorAll('.chart-strip-bar > span');

    expect(strip).toBeTruthy();
    expect(segments).toHaveLength(columns.length * 2);
    expect(segments[0]?.getAttribute('style')).toContain('background');
    expect(container.querySelector('.chart-strip-marker')).toBeTruthy();
  });
});
