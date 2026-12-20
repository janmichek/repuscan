import { describe, expect, it } from 'vitest';
import { starPath } from './geometry';

describe('starPath', () => {
  it('draws a closed ten-vertex five-point star starting at the top point', () => {
    const d = starPath({ cx: 20, cy: 20, outer: 10, inner: 4, rotation: 0 });
    const vertices = d.match(/[ML]/g) ?? [];

    expect(vertices).toHaveLength(10);
    expect(d.startsWith('M20 10 ')).toBe(true);
    expect(d.endsWith(' Z')).toBe(true);
  });

  it('rotates the star around its centre', () => {
    const straight = starPath({ cx: 20, cy: 20, outer: 10, inner: 4, rotation: 0 });
    const rotated = starPath({ cx: 20, cy: 20, outer: 10, inner: 4, rotation: 36 });

    expect(rotated).not.toBe(straight);
  });
});
