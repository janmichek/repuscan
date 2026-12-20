import { useId } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { arcPath, starPath } from '../marks/geometry';

/** Left-side ring, set once by hand instead of hashed from an address. */
const RING = arcPath({ cx: 16, cy: 18, radius: 16, start: 120, sweep: 62 });

const STARS = [
  {
    key: 'nw',
    d: starPath({ cx: 7.5, cy: 8, outer: 2.2, inner: 0.95, rotation: 18 }),
    fill: '#fde68a',
    opacity: 0.95,
  },
  {
    key: 'ne',
    d: starPath({ cx: 33.5, cy: 7.5, outer: 1.5, inner: 0.65, rotation: 36 }),
    fill: '#e0f2fe',
    opacity: 0.82,
  },
  {
    key: 'sw',
    d: starPath({ cx: 8, cy: 32.5, outer: 1.6, inner: 0.7, rotation: 10 }),
    fill: '#a5f3fc',
    opacity: 0.82,
  },
  {
    key: 'se',
    d: starPath({ cx: 33, cy: 33.5, outer: 2, inner: 0.9, rotation: 28 }),
    fill: '#fde68a',
    opacity: 0.9,
  },
] as const;

type Props = {
  icon?: ComponentType<{ size?: number; strokeWidth?: number }> | undefined;
  /** Custom glyph (for example a chain logo) rendered in place of the icon. */
  children?: ReactNode;
};

/**
 * Fixed identicon plate behind a page glyph: deep-ocean ground, one diagonal
 * shade, a halftone patch, stars, a solid half-disc and an open arc. Hand-set
 * rather than hash-derived, so a page always shows the same mark.
 */
export function PageIconMark({ icon: Icon, children }: Props) {
  const id = useId().replace(/:/g, '');
  const dots = `page-icon-dots-${id}`;
  const patch = `page-icon-patch-${id}`;

  return (
    <span className="page-header-icon">
      <svg className="page-header-icon-art" viewBox="0 0 40 40" aria-hidden="true">
        <defs>
          <pattern
            id={dots}
            width="5"
            height="5"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(24)"
          >
            <circle cx="2.5" cy="2.5" r="0.8" fill="#a5f3fc" />
          </pattern>
          <clipPath id={patch}>
            <circle cx="30" cy="10" r="12" />
          </clipPath>
        </defs>
        <rect width="40" height="40" fill="#062a44" />
        <path d="M0 40 40 0 40 40Z" fill="#0a3f5e" />
        <path d="M41 25a9 9 0 0 0 0 18Z" fill="#0891b2" />
        <rect
          width="40"
          height="40"
          fill={`url(#${dots})`}
          clipPath={`url(#${patch})`}
          opacity="0.5"
        />
        <path
          d={RING}
          fill="none"
          stroke="#5eead4"
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.7"
        />
        {STARS.map((star) => (
          <path key={star.key} d={star.d} fill={star.fill} opacity={star.opacity} />
        ))}
      </svg>
      <span className="page-header-icon-glyph">
        {children ?? (Icon ? <Icon size={32} strokeWidth={2} /> : null)}
      </span>
    </span>
  );
}
