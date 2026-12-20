import { buildAvatarComet, clearOfComet, halftoneCorner, type AvatarComet } from './avatarComet';
import { buildAvatarHalftone, type AvatarHalftone } from './avatarHalftoneArt';
import { hashText, nextHash, pickColor } from './hash';

/** Deep night-sky grounds with pale five-point stars and one accent comet. */
const BG_PALETTE = ['#0a1d45', '#0b2440', '#102a5c', '#0a3550'] as const;

const ACCENTS = ['#7dd3fc', '#5eead4', '#a5b4fc'] as const;

const STAR_FILLS = ['#fef3c7', '#fde68a', '#e0f2fe', '#a5f3fc', '#ddd6fe'] as const;

const SPECK_FILLS = ['#e0f2fe', '#fde68a', '#c7d2fe', '#a5f3fc'] as const;

export const AVATAR_SHADE = '#050d24';

/** The letter sits in the middle of the tile; stars stay outside this box. */
const LETTER_BOX = { left: 14.5, right: 35.5, top: 14, bottom: 36 } as const;

const COMPACT_STARS_MIN = 1;
const COMPACT_STARS_SPAN = 2;
const SKY_STARS_MIN = 2;
const SKY_STARS_SPAN = 2;
const STAR_ATTEMPTS = 48;
const SPECK_COUNT = 5;

type AvatarStar = {
  key: number;
  x: number;
  y: number;
  outer: number;
  inner: number;
  rotation: number;
  fill: string;
  opacity: number;
  compact: boolean;
};

type AvatarSpeck = {
  key: number;
  x: number;
  y: number;
  r: number;
  fill: string;
  opacity: number;
};

export type AvatarArt = {
  bg: string;
  shadePath: string;
  accent: string;
  comet: AvatarComet;
  halftone: AvatarHalftone;
  stars: AvatarStar[];
  specks: AvatarSpeck[];
};

type StarsBuild = {
  stars: AvatarStar[];
  state: number;
};

type SpecksBuild = {
  specks: AvatarSpeck[];
  state: number;
};

type StarField = { placed: AvatarStar[]; comet: AvatarComet };

function overlapsLetter(x: number, y: number, outer: number): boolean {
  return (
    x + outer > LETTER_BOX.left &&
    x - outer < LETTER_BOX.right &&
    y + outer > LETTER_BOX.top &&
    y - outer < LETTER_BOX.bottom
  );
}

function starFits(x: number, y: number, outer: number, field: StarField): boolean {
  const margin = outer + 0.8;

  if (x < margin || x > 50 - margin || y < margin || y > 50 - margin) return false;

  if (overlapsLetter(x, y, outer) || !clearOfComet(field.comet, x, y, outer)) return false;

  for (const star of field.placed) {
    const gap = outer + star.outer + 1.4;

    if ((x - star.x) ** 2 + (y - star.y) ** 2 < gap * gap) return false;
  }

  return true;
}

function nextStarPosition(state: number, outer: number, field: StarField) {
  let next = state;

  for (let attempt = 0; attempt < STAR_ATTEMPTS; attempt++) {
    const angleHash = nextHash(next);
    const radiusHash = nextHash(angleHash);
    const angle = ((angleHash % 360) * Math.PI) / 180;
    const distance = 15.5 + (radiusHash % 70) / 10;
    const x = 25 + Math.cos(angle) * distance;
    const y = 25 + Math.sin(angle) * distance;

    next = nextHash(radiusHash);

    if (starFits(x, y, outer, field)) return { x, y, state: next };
  }

  // A dense tile can exhaust the sampled ring; fall back to a safe slot.
  const slots = [
    { x: 8, y: 8 },
    { x: 42, y: 8 },
    { x: 42, y: 42 },
    { x: 8, y: 42 },
    { x: 10, y: 25 },
    { x: 40, y: 25 },
    { x: 16, y: 7 },
    { x: 34, y: 43 },
  ] as const;

  const slot = slots.find((candidate) => starFits(candidate.x, candidate.y, outer, field)) ??
    slots[field.placed.length % slots.length] ?? { x: 8, y: 8 };

  return { x: slot.x, y: slot.y, state: next };
}

function buildStars(seedState: number, comet: AvatarComet): StarsBuild {
  let state = seedState;
  const stars: AvatarStar[] = [];
  const compactCount = COMPACT_STARS_MIN + (state % COMPACT_STARS_SPAN);

  state = nextHash(state);

  const skyCount = SKY_STARS_MIN + (state % SKY_STARS_SPAN);

  state = nextHash(state);

  const total = compactCount + skyCount;

  for (let i = 0; i < total; i++) {
    const compact = i < compactCount;
    const fillPick = pickColor(STAR_FILLS, state);
    const rotationHash = nextHash(fillPick.state);
    const sizeHash = nextHash(rotationHash);
    const opacityHash = nextHash(sizeHash);
    const outer = compact ? 2.4 + (sizeHash % 5) * 0.5 : 1.1 + (sizeHash % 5) * 0.22;
    const position = nextStarPosition(opacityHash, outer, { placed: stars, comet });

    state = position.state;

    stars.push({
      key: i,
      x: position.x,
      y: position.y,
      outer,
      inner: outer * 0.44,
      rotation: rotationHash % 72,
      fill: fillPick.color,
      opacity: 0.68 + (opacityHash % 30) / 100,
      compact,
    });
  }

  return { stars, state };
}

function buildSpecks(seedState: number, comet: AvatarComet): SpecksBuild {
  let state = seedState;
  const specks: AvatarSpeck[] = [];

  for (let i = 0; i < SPECK_COUNT; i++) {
    const fillPick = pickColor(SPECK_FILLS, state);
    const xHash = nextHash(fillPick.state);
    const yHash = nextHash(xHash);
    const radiusHash = nextHash(yHash);
    const x = 4 + (fillPick.state % 42);
    const y = 4 + (xHash % 42);
    const r = 0.35 + (yHash % 6) / 10;

    if (!overlapsLetter(x, y, r) && clearOfComet(comet, x, y, r)) {
      specks.push({
        key: specks.length,
        x,
        y,
        r,
        fill: fillPick.color,
        opacity: 0.3 + (radiusHash % 50) / 100,
      });
    }

    state = nextHash(radiusHash);
  }

  return { specks, state };
}

/** Deterministic star-map art; the same seed always draws the same sky. */
export function buildAvatarArt(seed: string): AvatarArt {
  let state = hashText(`${seed}#stars`) || 1;
  const bgPick = pickColor(BG_PALETTE, state);

  state = bgPick.state;
  const accentPick = pickColor(ACCENTS, state);

  state = accentPick.state;

  const { halftone, state: halftoneState } = buildAvatarHalftone(state);

  state = halftoneState;

  const { comet, state: cometState } = buildAvatarComet(
    state,
    accentPick.color,
    halftoneCorner(halftone)
  );

  state = cometState;

  const { stars, state: starsState } = buildStars(state, comet);

  state = starsState;

  const { specks, state: specksState } = buildSpecks(state, comet);

  state = specksState;

  return {
    bg: bgPick.color,
    shadePath: state % 2 === 0 ? 'M0 50 L50 0 L50 50 Z' : 'M0 0 L50 0 L0 50 Z',
    accent: accentPick.color,
    comet,
    halftone,
    stars,
    specks,
  };
}
