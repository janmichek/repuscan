import { useEffect, useId, useRef } from 'react';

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

// Bounding-box centre of the star; matches transform-origin 50% 50%.
const STAR_CX = 11.1;
const STAR_CY = (4.7 + 12.12) / 2;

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

function rotatePath(d: string, angle: number): string {
  const rad = (angle * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  return d.replace(
    /([ML])\s*(-?[\d.]+)\s+(-?[\d.]+)/g,
    (_m: string, cmd: string, x: string, y: string) => {
      const px = parseFloat(x);
      const py = parseFloat(y);
      const rx = STAR_CX + (px - STAR_CX) * cos - (py - STAR_CY) * sin;
      const ry = STAR_CY + (px - STAR_CX) * sin + (py - STAR_CY) * cos;

      return `${cmd}${rx.toFixed(2)} ${ry.toFixed(2)}`;
    }
  );
}

/**
 * The repuscan mark: a geometric R with a five-point star cut out of its bowl
 * as true negative space. The star is erased with an SVG <mask> (a supported
 * technique) so the cut-out stays a real hole and does not bleed into the
 * backdrop. The star is animated by rotating its path geometry directly,
 * because CSS transforms do not apply to elements inside a <mask>.
 */
export function BrandMark({ size = 28, decorative, animated }: Props) {
  const starRef = useRef<SVGPathElement | null>(null);
  const frameRef = useRef<number | null>(null);
  const startedRef = useRef<number>(0);
  const maskId = `brand-mark-star-${useId().replace(/:/g, '')}`;

  useEffect(() => {
    const el = starRef.current;

    if (!animated || !el) return () => {};

    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');

    const stop = () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }

      el.setAttribute('d', STAR_CUT);
    };

    const start = () => {
      if (mql.matches) return;
      startedRef.current = performance.now();

      const loop = (now: number) => {
        const current = starRef.current;

        if (!current) return;

        const progress = ((now - startedRef.current) % 8000) / 8000;
        const angle = turnsAt(progress) * 360;

        current.setAttribute('d', rotatePath(STAR_CUT, angle));

        frameRef.current = requestAnimationFrame(loop);
      };

      frameRef.current = requestAnimationFrame(loop);
    };

    const onChange = () => {
      if (mql.matches) {
        stop();
      } else {
        stop();
        start();
      }
    };

    if (!mql.matches) start();

    mql.addEventListener('change', onChange);

    return () => {
      mql.removeEventListener('change', onChange);
      stop();
    };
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
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse">
          <rect x="4.2" y="3.2" width="17.09" height="17.8" fill="white" />
          <path ref={starRef} d={STAR_CUT} fill="black" />
        </mask>
      </defs>
      <path d={R_OUTER} fill="currentColor" mask={`url(#${maskId})`} />
    </svg>
  );
}
