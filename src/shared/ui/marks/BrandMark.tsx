import { useId } from 'react';

type Props = {
  size?: number | undefined;
  /** Set when the mark sits next to the wordmark and the link already names it. */
  decorative?: boolean | undefined;
};

const R_OUTER = 'M4.2 3.2 H13.2 A5.4 5.4 0 0 1 16.12 13.14 L21.29 21 H16.5 L11.89 14 H8 V21 H4.2 Z';

const STAR_CUT =
  'M11.1 4.7 L12.13 7.38 L15 7.53 L12.76 9.34 L13.51 12.12 L11.1 10.55 L8.69 12.12 L9.44 9.34 L7.2 7.53 L10.07 7.38 Z';

/**
 * The repuscan mark: a geometric R with a five-point star cut out of its bowl
 * as true negative space. It doubles as the capital initial in the wordmark
 * lockup; the favicon renders the same glyph on a night tile.
 */
export function BrandMark({ size = 28, decorative }: Props) {
  const maskId = `brand-mark-${useId().replace(/:/g, '')}`;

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
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          <rect width="24" height="24" fill="#fff" />
          <path className="brand-mark-star" d={STAR_CUT} fill="#000" />
        </mask>
      </defs>
      <path d={R_OUTER} fill="currentColor" mask={`url(#${maskId})`} />
    </svg>
  );
}
