import { arcPath } from './geometry';

const GLYPH_STARS = [
  { x: 31, y: 10, r: 1.35 },
  { x: 39, y: 14, r: 0.8 },
  { x: 34, y: 19, r: 1.05 },
] as const;

type Props = {
  accent: string;
  orbit: { start: number; sweep: number };
  label: string;
};

/** Small fallback face: a quiet star field plus the agent's initial. */
export function SmallGlyph({ accent, orbit, label }: Props) {
  return (
    <>
      <svg className="avatar-glyph-art" viewBox="0 0 50 50" aria-hidden="true">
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
            radius: 17,
            start: 70 + (orbit.start % 60),
            sweep: 58 + (orbit.sweep % 46),
          })}
          fill="none"
          stroke={accent}
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.9"
        />
      </svg>
      <span className="glyph">{label.trim().charAt(0).toUpperCase() || '#'}</span>
    </>
  );
}
