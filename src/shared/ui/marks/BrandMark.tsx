import { useEffect, useRef } from 'react';

type Props = {
  size?: number | undefined;
  /** Set when the mark sits next to the wordmark and the link already names it. */
  decorative?: boolean | undefined;
  /** When true, the star cut-out spins inside the letter (used by the loader). */
  animated?: boolean | undefined;
};

const R_OUTER = 'M4.2 3.2 H13.2 A5.4 5.4 0 0 1 16.12 13.14 L21.29 21 H16.5 L11.89 14 H8 V21 H4.2 Z';

const STAR_CUT =
  'M11.1 4.7 L12.13 7.38 L15 7.53 L12.76 9.34 L13.51 12.12 L11.1 10.55 L8.69 12.12 L9.44 9.34 L7.2 7.53 L10.07 7.38 Z';

const STAR_TURN_KEYFRAMES: Array<{ p: number; turns: number }> = [
  { p: 0, turns: 0 },
  { p: 0.05, turns: 0.32 },
  { p: 0.14, turns: 0.36 },
  { p: 0.28, turns: 0.39 },
  { p: 0.34, turns: 0.76 },
  { p: 0.45, turns: 0.8 },
  { p: 0.62, turns: 0.83 },
  { p: 0.68, turns: 1.16 },
  { p: 0.79, turns: 1.2 },
  { p: 1, turns: 2 },
];

function turnsAt(progress: number): number {
  const frames = STAR_TURN_KEYFRAMES;

  let result = frames[frames.length - 1]?.turns ?? 0;

  for (let i = 0; i < frames.length - 1; i++) {
    const a = frames[i];
    const b = frames[i + 1];

    if (a && b && progress >= a.p && progress < b.p) {
      const t = (progress - a.p) / (b.p - a.p);

      result = a.turns + (b.turns - a.turns) * t;

      break;
    }
  }

  return result;
}

/**
 * The repuscan mark: a geometric R with a five-point star cut out of its bowl
 * as true negative space. It doubles as the capital initial in the wordmark
 * lockup; the favicon renders the same glyph on a night tile.
 *
 * The star is painted with `mix-blend-mode: destination-out` so it erases the R
 * beneath it (a real hole) while staying a normal element whose transform can
 * animate. CSS transforms do not apply to elements inside a `<mask>`, so the
 * star cannot be spun while it is mask content — hence no `<mask>` here.
 */
export function BrandMark({ size = 28, decorative, animated }: Props) {
  const starRef = useRef<SVGPathElement | null>(null);
  const frameRef = useRef<number | null>(null);
  const startedRef = useRef<number>(0);

  useEffect(() => {
    const el = starRef.current;
    let cleanup: (() => void) | undefined;

    if (animated && el) {
      const mql = window.matchMedia('(prefers-reduced-motion: reduce)');

      if (!mql.matches) {
        const duration = 8000;

        startedRef.current = performance.now();

        const loop = (now: number) => {
          const current = starRef.current;

          if (!current) return;

          const progress = ((now - startedRef.current) % duration) / duration;
          const angle = turnsAt(progress) * 360;

          el.style.transform = `rotate(${angle}deg)`;

          frameRef.current = requestAnimationFrame(loop);
        };

        frameRef.current = requestAnimationFrame(loop);

        cleanup = () => {
          if (frameRef.current !== null) {
            cancelAnimationFrame(frameRef.current);

            frameRef.current = null;
          }

          el.style.transform = '';
        };
      }
    }

    return cleanup;
  }, [animated]);

  return (
    <svg
      className="brand-mark"
      width={size}
      height={size}
      viewBox="4.2 3.2 17.09 17.8"
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : 'repuscan'}
      aria-hidden={decorative ? true : undefined}
    >
      <path d={R_OUTER} fill="currentColor" />
      <path ref={starRef} className="brand-mark-star" d={STAR_CUT} fill="currentColor" />
    </svg>
  );
}
