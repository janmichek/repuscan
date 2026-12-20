import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, test } from 'vitest';
import { TileBox } from './TileBox';
import type { Tile } from './tileTypes';

afterEach(cleanup);

const scoreTile: Tile = {
  label: 'Filtered score',
  value: '86.80',
  hint: '80% interval 78.50–94',
  tone: 'main',
  meter: { kind: 'gauge', value: 86.8 },
};

describe('TileBox', () => {
  test('places the filtered score inside its ring', () => {
    const { container } = render(<TileBox tile={scoreTile} />);

    const box = container.querySelector('.score-ring-box');

    expect(box?.querySelector('svg.score-ring')).toBeTruthy();
    expect(box?.querySelector('.tile-value')?.textContent).toBe('86.80');
    expect(container.querySelectorAll('.tile-value')).toHaveLength(1);
  });
});
