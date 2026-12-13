import { hashText, nextHash, pickColor } from './hash';

/** Flat deep-ocean grounds with solid cyan motifs and one generated halftone patch. */
const BG_PALETTE = ['#062a44', '#083b5c', '#0a4a6b', '#0b3654', '#123a63'] as const;

const PALETTE: readonly string[] = [
  '#22d3ee',
  '#38bdf8',
  '#0ea5e9',
  '#60a5fa',
  '#2dd4bf',
  '#7dd3fc',
  '#2563eb',
  '#a5f3fc',
];

const RING_PALETTE = ['#e0f2fe', '#a5f3fc', '#5eead4', '#93c5fd'] as const;

type CircleMotif = {
  kind: 'ellipse';
  key: number;
  fill: string;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  rot: number;
};

type HalfMotif = {
  kind: 'half';
  key: number;
  fill: string;
  cx: number;
  cy: number;
  r: number;
  rot: number;
};

type Motif = CircleMotif | HalfMotif;

type IdenticonArt = {
  bg: string;
  shade: string;
  shadePath: string;
  motifs: Motif[];
  halftone: {
    fill: string;
    cx: number;
    cy: number;
    radius: number;
    spacing: number;
    dot: number;
    rot: number;
  };
  ring: {
    fill: string;
    radius: number;
    width: number;
    start: number;
    halfWidth: number;
    depth: number;
  };
};

type Step<T> = { value: T; state: number };

/** Two distinct fills for the circle and the edge shape. */
function pickPair(state: number): Step<{ first: string; second: string }> {
  const first = pickColor(PALETTE, state);
  const second = pickColor(PALETTE, first.state);

  const secondFill =
    second.color === first.color
      ? (PALETTE[(PALETTE.indexOf(first.color) + 3) % PALETTE.length] ?? first.color)
      : second.color;

  return { value: { first: first.color, second: secondFill }, state: second.state };
}

/** One clean circle, offset from the centre and never rotated. */
function pickCircle(state: number, fill: string): Step<Motif> {
  const angle = ((state % 360) * Math.PI) / 180;
  const positionHash = nextHash(state);
  const sizeHash = nextHash(positionHash);
  const offset = 3 + (positionHash % 7);
  const radius = 15 + (sizeHash % 6);

  return {
    value: {
      kind: 'ellipse',
      key: 0,
      fill,
      cx: 32 + Math.cos(angle) * offset,
      cy: 32 + Math.sin(angle) * offset,
      rx: radius,
      ry: radius,
      rot: 0,
    },
    state: sizeHash,
  };
}

/** One half-disc anchored to an edge, so the silhouette stays simple. */
function pickHalf(state: number, fill: string): Step<Motif> {
  const sizeHash = nextHash(state);
  const alongHash = nextHash(sizeHash);
  const edge = state % 4;
  const r = 14 + (sizeHash % 6);
  const along = 14 + (alongHash % 36);
  const base = { kind: 'half', key: 1, fill, r } satisfies Omit<HalfMotif, 'cx' | 'cy' | 'rot'>;

  let value: Motif;

  if (edge === 0) {
    value = { ...base, cx: along, cy: 0, rot: 180 };
  } else if (edge === 1) {
    value = { ...base, cx: along, cy: 64, rot: 0 };
  } else if (edge === 2) {
    value = { ...base, cx: 0, cy: along, rot: 90 };
  } else {
    value = { ...base, cx: 64, cy: along, rot: 270 };
  }

  return { value, state: nextHash(alongHash) };
}

/** The dot grid patch the marks are known for. */
function pickHalftone(state: number): Step<IdenticonArt['halftone']> {
  const pick = pickColor(RING_PALETTE, state);
  const cyHash = nextHash(pick.state);

  return {
    value: {
      fill: pick.color,
      cx: 20 + (pick.state % 25),
      cy: 20 + (cyHash % 25),
      radius: 10 + (pick.state % 11),
      spacing: 6 + (pick.state % 4),
      dot: 1 + (pick.state % 5) / 10,
      rot: pick.state % 90,
    },
    state: nextHash(cyHash),
  };
}

/** A wide, shallow accent curve that follows the mark's edge. */
function pickRing(state: number): Step<IdenticonArt['ring']> {
  const pick = pickColor(RING_PALETTE, state);
  const widthHash = nextHash(pick.state);
  const depthHash = nextHash(widthHash);

  return {
    value: {
      fill: pick.color,
      radius: 18 + (pick.state % 4),
      width: 3 + (pick.state % 3),
      start: pick.state % 360,
      halfWidth: 22 + (widthHash % 6),
      depth: 3 + (depthHash % 3),
    },
    state: depthHash,
  };
}

export function buildArt(address: string): IdenticonArt {
  let state = hashText(`addr:${address.trim().toLowerCase()}`) || 1;
  const bgPick = pickColor(BG_PALETTE, state);

  state = bgPick.state;

  const shadePick = pickColor(BG_PALETTE, state);

  state = shadePick.state;

  const fills = pickPair(state);

  state = fills.state;

  const circle = pickCircle(state, fills.value.first);

  state = circle.state;

  const half = pickHalf(state, fills.value.second);

  state = half.state;

  const halftone = pickHalftone(state);

  state = halftone.state;

  const ring = pickRing(state);

  return {
    bg: bgPick.color,
    shade: shadePick.color,
    shadePath: ring.state % 2 === 0 ? 'M0 64 L64 0 L64 64 Z' : 'M0 0 L64 0 L0 64 Z',
    motifs: [circle.value, half.value],
    halftone: halftone.value,
    ring: ring.value,
  };
}
