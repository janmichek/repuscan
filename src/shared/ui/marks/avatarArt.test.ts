import { describe, expect, it } from 'vitest';
import { buildAvatarArt } from './avatarArt';

const LETTER_BOX = { left: 14.5, right: 35.5, top: 14, bottom: 36 } as const;

describe('buildAvatarArt', () => {
  it('is deterministic for a seed and varies across seeds', () => {
    const first = buildAvatarArt('8453:1231529');
    const same = buildAvatarArt('8453:1231529');
    const other = buildAvatarArt('8453:1231530');

    expect(same).toEqual(first);
    expect(other).not.toEqual(first);
  });

  it('varies star count and positions between seeds', () => {
    const seeds = Array.from({ length: 24 }, (_, index) => `8453:${index}`);
    const arts = seeds.map((seed) => buildAvatarArt(seed));
    const totalCounts = new Set(arts.map((art) => art.stars.length));

    const compactCounts = new Set(
      arts.map((art) => art.stars.filter((star) => star.compact).length)
    );

    const positions = new Set(
      arts.map((art) =>
        art.stars.map((star) => `${star.x.toFixed(2)},${star.y.toFixed(2)}`).join(';')
      )
    );

    expect(totalCounts.size).toBeGreaterThan(1);
    expect(compactCounts.size).toBeGreaterThan(1);
    expect(positions.size).toBeGreaterThan(1);
  });

  it('keeps stars inside the tile and clear of the letter', () => {
    for (let index = 0; index < 40; index++) {
      const art = buildAvatarArt(`8453:${index}`);

      expect(art.stars.length).toBeGreaterThanOrEqual(3);
      expect(art.stars.length).toBeLessThanOrEqual(5);
      expect(art.stars.filter((star) => star.compact).length).toBeGreaterThanOrEqual(1);
      expect(art.stars.filter((star) => star.compact).length).toBeLessThanOrEqual(2);
      expect(art.specks.length).toBeLessThanOrEqual(5);

      for (const star of art.stars) {
        expect(star.x - star.outer).toBeGreaterThan(0);
        expect(star.x + star.outer).toBeLessThan(50);
        expect(star.y - star.outer).toBeGreaterThan(0);
        expect(star.y + star.outer).toBeLessThan(50);

        const clearOfLetter =
          star.x + star.outer <= LETTER_BOX.left ||
          star.x - star.outer >= LETTER_BOX.right ||
          star.y + star.outer <= LETTER_BOX.top ||
          star.y - star.outer >= LETTER_BOX.bottom;

        expect(clearOfLetter).toBe(true);
      }
    }
  });

  it('generates a halftone patch for the dot grid background', () => {
    const art = buildAvatarArt('8453:1231529');

    expect(art.halftone.radius).toBeGreaterThan(0);
    expect(art.halftone.spacing).toBeGreaterThan(0);
    expect(art.halftone.dot).toBeGreaterThan(0);
    expect(art.halftone.opacity).toBeGreaterThan(0);
    expect(art.halftone).toEqual(buildAvatarArt('8453:1231529').halftone);
  });

  it('places one comet in an open corner away from the halftone patch', () => {
    const art = buildAvatarArt('8453:1231529');
    const comet = art.comet;
    const endX = comet.x + Math.cos(comet.angle) * comet.tail;
    const endY = comet.y + Math.sin(comet.angle) * comet.tail;

    expect(comet.head).toBeGreaterThan(0);
    expect(comet.tail).toBeGreaterThan(0);
    expect(comet.x).toBeGreaterThan(comet.head);
    expect(comet.x).toBeLessThan(50 - comet.head);
    expect(comet.y).toBeGreaterThan(comet.head);
    expect(comet.y).toBeLessThan(50 - comet.head);
    expect(endX).toBeGreaterThan(0);
    expect(endX).toBeLessThan(50);
    expect(endY).toBeGreaterThan(0);
    expect(endY).toBeLessThan(50);
    expect(Math.abs(comet.x - art.halftone.cx)).toBeGreaterThan(8);
  });
});
