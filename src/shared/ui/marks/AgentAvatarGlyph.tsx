import { arcPath } from './geometry';

const SHADE = '#050d24';

const GLYPH_STARS = [
  { x: 31, y: 10, r: 1.35 },
  { x: 39, y: 14, r: 0.8 },
  { x: 34, y: 19, r: 1.05 },
] as const;

type Props = {
  bg: string;
  accent: string;
  shadePath: string;
  orbitStart: number;
  orbitSweep: number;
  orbitRadius: number;
  bubble: string;
  bubbleRadius: number;
};

/** The compact tile: seeded ground, constellation, arc and the logo's corner bubble. */
export function AgentAvatarGlyph({
  bg,
  accent,
  shadePath,
  orbitStart,
  orbitSweep,
  orbitRadius,
  bubble,
  bubbleRadius,
}: Props) {
  const arcRadius = 17 + (orbitRadius % 5);
  const arcStart = orbitStart % 360;
  const arcSweep = 24 + (orbitSweep % 38);
  const arcWidth = 2 + (orbitSweep % 3) * 0.25;

  return (
    <svg className="avatar-glyph-art" viewBox="0 0 50 50" aria-hidden="true">
      <rect width="50" height="50" fill={bg} />
      <rect width="50" height="50" fill={bubble} opacity="0.24" />
      <path d={shadePath} fill={SHADE} opacity="0.5" />
      {GLYPH_STARS.map((star, index) => (
        <circle
          key={`${star.x}-${star.y}`}
          cx={star.x}
          cy={star.y}
          r={star.r}
          fill={index % 2 === 0 ? accent : '#bfe9f2'}
          opacity={0.55 + index * 0.07}
        />
      ))}
      <path
        d={arcPath({
          cx: 26,
          cy: 27,
          radius: arcRadius,
          start: arcStart,
          sweep: arcSweep,
        })}
        fill="none"
        stroke={accent}
        strokeWidth={arcWidth}
        strokeLinecap="round"
        opacity="0.9"
      />
      <circle cx="50" cy="50" r={bubbleRadius} fill={bubble} />
    </svg>
  );
}
