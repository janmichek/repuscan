import { useMemo, useState, type ReactNode } from 'react';
import { arcPath } from './geometry';
import { hashText, nextHash, pickColor } from './hash';
import { toDisplayUrl } from '../../lib/explorer/data/metadata';

const CELLS = [
  '#0f9d8a',
  '#0d8f9c',
  '#2b7fd9',
  '#3d6fdb',
  '#4a63d9',
  '#17327a',
  '#0d4a6b',
  '#12295f',
] as const;

const BG_PALETTE = ['#0a1d45', '#0b2440', '#102a5c', '#0a3550'] as const;

const SHADE = '#050d24';

const ACCENTS = ['#7dd3fc', '#5eead4', '#a5b4fc'] as const;

const SPECKLES = ['#e0f2fe', '#a5f3fc', '#c7d2fe', '#7dd3fc'] as const;

type Props = {
  image?: string | undefined;
  label: string;
  pending?: boolean | undefined;
  seed?: string | undefined;
  large?: boolean | undefined;
};

type Cell = { key: number; x: number; y: number; fill: string };

type Speckle = { key: number; x: number; y: number; r: number; fill: string };

type AvatarArt = {
  bg: string;
  shadePath: string;
  cells: Cell[];
  accent: string;
  orbit: { radius: number; start: number; sweep: number };
  speckles: Speckle[];
};

function buildArt(seed: string): AvatarArt {
  let state = hashText(`${seed}#matrix`) || 1;
  const bgPick = pickColor(BG_PALETTE, state);

  state = bgPick.state;

  const paletteSize = 2 + (state % 2);
  const palette: string[] = [];

  for (let i = 0; i < paletteSize; i++) {
    const picked = pickColor(CELLS, state);

    palette.push(picked.color);
    state = picked.state;
  }

  const cells: Cell[] = [];

  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 3; col++) {
      const picked = pickColor(palette, state);

      state = picked.state;

      const xs = col === 2 ? [col] : [col, 4 - col];

      for (const x of xs)
        cells.push({
          key: row * 5 + x,
          x: x * 10 + 0.7,
          y: row * 10 + 0.7,
          fill: picked.color,
        });
    }
  }

  state = nextHash(state);

  const accent = ACCENTS[state % ACCENTS.length] ?? ACCENTS[0];

  state = nextHash(state);

  const orbit = {
    radius: 20 + (state % 4),
    start: state % 360,
    sweep: 80 + (nextHash(state) % 170),
  };

  const speckles: Speckle[] = [];

  for (let i = 0; i < 7; i++) {
    const picked = pickColor(SPECKLES, state);

    state = picked.state;

    speckles.push({
      key: i,
      x: 5 + (state % 40),
      y: 5 + (nextHash(state) % 40),
      r: 0.6 + (state % 9) / 10,
      fill: picked.color,
    });

    state = nextHash(state);
  }

  return {
    bg: bgPick.color,
    shadePath: state % 2 === 0 ? 'M0 50 L50 0 L50 50 Z' : 'M0 0 L50 0 L0 50 Z',
    cells,
    accent,
    orbit,
    speckles,
  };
}

type PatternProps = {
  art: AvatarArt;
};

function renderAvatarPattern({ art }: PatternProps) {
  return (
    <svg className="pattern" viewBox="0 0 50 50" aria-hidden="true">
      <rect width="50" height="50" fill={art.bg} />
      <path d={art.shadePath} fill={SHADE} />
      {art.cells.map((cell) => (
        <rect
          key={cell.key}
          x={cell.x}
          y={cell.y}
          width={8.6}
          height={8.6}
          rx={1.6}
          fill={cell.fill}
        />
      ))}
      <path
        d={arcPath({
          cx: 25,
          cy: 25,
          radius: art.orbit.radius,
          start: art.orbit.start,
          sweep: art.orbit.sweep,
        })}
        fill="none"
        stroke={art.accent}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {art.speckles.map((speckle) => (
        <circle key={speckle.key} cx={speckle.x} cy={speckle.y} r={speckle.r} fill={speckle.fill} />
      ))}
      <rect
        x="1.2"
        y="1.2"
        width="47.6"
        height="47.6"
        rx="9"
        fill="none"
        stroke={art.accent}
        strokeWidth="1"
      />
    </svg>
  );
}

const GLYPH_STARS = [
  { x: 31, y: 10, r: 1.35 },
  { x: 39, y: 14, r: 0.8 },
  { x: 34, y: 19, r: 1.05 },
] as const;

function smallGlyph(art: AvatarArt) {
  return (
    <svg className="avatar-glyph-art" viewBox="0 0 50 50" aria-hidden="true">
      {GLYPH_STARS.map((star, index) => (
        <circle
          key={`${star.x}-${star.y}`}
          cx={star.x}
          cy={star.y}
          r={star.r}
          fill={index % 2 === 0 ? art.accent : '#bfe9f2'}
          opacity={0.55 + index * 0.07}
        />
      ))}
      <path
        d={arcPath({
          cx: 26,
          cy: 27,
          radius: 17,
          start: 70 + (art.orbit.start % 60),
          sweep: 58 + (art.orbit.sweep % 46),
        })}
        fill="none"
        stroke={art.accent}
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.9"
      />
    </svg>
  );
}

export function AgentAvatar({ image, label, pending, seed, large }: Props) {
  const [failedSrc, setFailedSrc] = useState<string | undefined>(undefined);
  const art = useMemo(() => buildArt(seed ?? label), [seed, label]);
  const src = toDisplayUrl(image);
  const showImage = Boolean(src) && src !== failedSrc;

  if (pending) return <span className="avatar skeleton" aria-hidden="true" />;

  const classes = ['avatar'];

  if (large) classes.push('large');

  if (!showImage) classes.push('letter', 'avatar-art');

  let face: ReactNode;

  if (showImage && src) {
    face = (
      <img
        src={src}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => {
          setFailedSrc(src);
        }}
      />
    );
  } else if (large) {
    face = (
      <>
        {renderAvatarPattern({ art })}
        <span className="glyph">{label.trim().charAt(0).toUpperCase() || '#'}</span>
      </>
    );
  } else {
    face = smallGlyph(art);
  }

  return <span className={classes.join(' ')}>{face}</span>;
}
