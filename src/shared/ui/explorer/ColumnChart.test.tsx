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

/** Ten bins with one or two rows each: the shape that used to fall back to a strip. */
const histogram: Column[] = Array.from({ length: 10 }, (_, index) => ({
  label: `${index * 10}–${index * 10 + 10}`,
  title: `${index * 10}–${index * 10 + 10}: ${index === 0 ? 2 : 1} feedback`,
  segments: [{ key: 'count', value: index === 0 ? 2 : 1 }],
}));

const series = [{ key: 'count', label: 'feedback', color: 'rgb(1, 2, 3)' }];

describe('ColumnChart histogram', () => {
  test('keeps a small histogram on the full plot instead of a strip', () => {
    const { container } = render(
      <ColumnChart title="Rating values, normalised" columns={histogram} series={series} />
    );

    const plot = container.querySelector('.chart-plot');

    expect(container.querySelector('.chart-strip')).toBeNull();
    expect(plot).toBeTruthy();
    expect(plot?.parentElement?.style.display).not.toBe('none');
    expect(container.querySelectorAll('.chart-plot svg rect')).toHaveLength(histogram.length);
  });
});
