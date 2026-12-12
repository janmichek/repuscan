import { useMemo } from 'react';
import { arcPath } from './geometry';
import { hashText, nextHash, pickColor } from './hash';

/** Flat deep-ocean grounds with solid cyan motifs and one generated halftone patch. */
const BG_PALETTE = ['#062a44', '#083b5c', '#0a4a6b', '#0b3654', '#123a63'] as const;

const PALETTE = [
  '#22d3ee',
  '#38bdf8',
  '#0ea5e9',
  '#60a5fa',
  '#2dd4bf',
  '#7dd3fc',
  '#2563eb',
  '#a5f3fc',
] as const;

const RING_PALETTE = ['#e0f2fe', '#a5f3fc', '#5eead4', '#93c5fd'] as const;

type Props = {
  address: string;
  size?: number | undefined;
};

type Motif =
  | {
      kind: 'ellipse';
      key: number;
      fill: string;
      cx: number;
      cy: number;
      rx: number;
      ry: number;
      rot: number;
    }
  | {
      kind: 'half';
      key: number;
      fill: string;
      cx: number;
      cy: number;
      r: number;
      rot: number;
    };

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
  ring: { fill: string; radius: number; width: number; start: number; sweep: number };
};

function buildArt(address: string): IdenticonArt {
  let state = hashText(`addr:${address.trim().toLowerCase()}`) || 1;
  const bgPick = pickColor(BG_PALETTE, state);

  state = bgPick.state;

  const shadePick = pickColor(BG_PALETTE, state);

  state = shadePick.state;

  const motifs: Motif[] = [];

  for (let i = 0; i < 3; i++) {
    const fillPick = pickColor(PALETTE, state);

    state = fillPick.state;

    const angle = (state % 360) * (Math.PI / 180);

    state = nextHash(state);

    const dist = 7 + (state % 14);

    state = nextHash(state);

    const cx = 32 + Math.cos(angle) * dist;
    const cy = 32 + Math.sin(angle) * dist;

    if (state % 3 === 0) {
      motifs.push({
        kind: 'half',
        key: i,
        fill: fillPick.color,
        cx,
        cy,
        r: 13 + (state % 12),
        rot: state % 360,
      });
    } else {
      motifs.push({
        kind: 'ellipse',
        key: i,
        fill: fillPick.color,
        cx,
        cy,
        rx: 9 + (state % 15),
        ry: 9 + (nextHash(state) % 15),
        rot: state % 360,
      });
    }

    state = nextHash(state);
  }

  const halftonePick = pickColor(RING_PALETTE, state);

  state = halftonePick.state;

  const halftone = {
    fill: halftonePick.color,
    cx: 20 + (state % 25),
    cy: 20 + (nextHash(state) % 25),
    radius: 10 + (state % 11),
    spacing: 6 + (state % 4),
    dot: 1 + (state % 5) / 10,
    rot: state % 90,
  };

  state = nextHash(state);

  const ringPick = pickColor(RING_PALETTE, state);

  state = ringPick.state;

  return {
    bg: bgPick.color,
    shade: shadePick.color,
    shadePath: state % 2 === 0 ? 'M0 64 L64 0 L64 64 Z' : 'M0 0 L64 0 L0 64 Z',
    motifs,
    halftone,
    ring: {
      fill: ringPick.color,
      radius: 17 + (state % 11),
      width: 3 + (state % 4),
      start: state % 360,
      sweep: 170 + (nextHash(state) % 130),
    },
  };
}

function halfPath(cx: number, cy: number, r: number): string {
  return `M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy} Z`;
}

export function AddressIdenticon({ address, size = 16 }: Props) {
  const art = useMemo(() => buildArt(address), [address]);

  const uid = useMemo(() => `identicon-${hashText(address).toString(36)}`, [address]);

  return (
    <span className="addr-identicon" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 64 64">
        <defs>
          <pattern
            id={`${uid}-dots`}
            width={art.halftone.spacing}
            height={art.halftone.spacing}
            patternUnits="userSpaceOnUse"
            patternTransform={`rotate(${art.halftone.rot})`}
          >
            <circle
              cx={art.halftone.spacing / 2}
              cy={art.halftone.spacing / 2}
              r={art.halftone.dot}
              fill={art.halftone.fill}
            />
          </pattern>
          <clipPath id={`${uid}-clip`}>
            <circle cx={art.halftone.cx} cy={art.halftone.cy} r={art.halftone.radius} />
          </clipPath>
        </defs>
        <rect width="64" height="64" fill={art.bg} />
        <path d={art.shadePath} fill={art.shade} />
        {art.motifs.map((motif) =>
          motif.kind === 'half' ? (
            <path
              key={motif.key}
              d={halfPath(motif.cx, motif.cy, motif.r)}
              fill={motif.fill}
              transform={`rotate(${motif.rot} ${motif.cx} ${motif.cy})`}
            />
          ) : (
            <ellipse
              key={motif.key}
              cx={motif.cx}
              cy={motif.cy}
              rx={motif.rx}
              ry={motif.ry}
              fill={motif.fill}
              transform={`rotate(${motif.rot} ${motif.cx} ${motif.cy})`}
            />
          )
        )}
        <rect width="64" height="64" fill={`url(#${uid}-dots)`} clipPath={`url(#${uid}-clip)`} />
        <path
          d={arcPath({
            cx: 32,
            cy: 32,
            radius: art.ring.radius,
            start: art.ring.start,
            sweep: art.ring.sweep,
          })}
          fill="none"
          stroke={art.ring.fill}
          strokeWidth={art.ring.width}
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
