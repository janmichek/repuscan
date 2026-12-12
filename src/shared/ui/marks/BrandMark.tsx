import { useId } from 'react';

type Props = {
  size?: number | undefined;
  /** Set when the mark sits next to the wordmark and the link already names it. */
  decorative?: boolean | undefined;
};

/**
 * The repuscan seal: a trust shield carrying a live reputation pulse, inside a
 * dark tile with a cyan-to-blue ring. Header and hero.
 */
export function BrandMark({ size = 28, decorative }: Props) {
  const id = useId().replace(/:/g, '');
  const ring = `ring-${id}`;
  const badge = `badge-${id}`;

  return (
    <svg
      className="brand-mark"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : 'repuscan'}
      aria-hidden={decorative ? true : undefined}
    >
      <defs>
        <linearGradient id={ring} x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="#67e8f9" />
          <stop offset="0.55" stopColor="#22d3ee" />
          <stop offset="1" stopColor="#3b82f6" />
        </linearGradient>
        <linearGradient id={badge} x1="8" y1="7" x2="24" y2="25" gradientUnits="userSpaceOnUse">
          <stop stopColor="#a5f3fc" />
          <stop offset="1" stopColor="#3b82f6" />
        </linearGradient>
      </defs>
      <rect x="1.5" y="1.5" width="29" height="29" rx="9" fill={`url(#${ring})`} />
      <rect x="4" y="4" width="24" height="24" rx="6.5" fill="#061522" />
      <path
        d="M16 7.2 23.6 10.1v5.8c0 4.7-3.1 7.9-7.6 9.5-4.5-1.6-7.6-4.8-7.6-9.5v-5.8Z"
        fill="#22d3ee"
        fillOpacity="0.07"
        stroke={`url(#${badge})`}
        strokeLinejoin="round"
        strokeWidth="1.9"
      />
      <path
        d="M11.7 16.2h2.8l1.7-3.7 2.1 7.4 1.5-3.7h2.5"
        fill="none"
        stroke="#67e8f9"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.9"
      />
    </svg>
  );
}
