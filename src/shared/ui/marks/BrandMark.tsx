import { useId } from 'react';

type Props = {
  size?: number | undefined;
  /** Set when the mark sits next to the wordmark and the link already names it. */
  decorative?: boolean | undefined;
};

/**
 * The repuscan mark: a night tile split by a diagonal, a constellation of agents
 * in the upper corner, a centred five-point star and a cyan quarter-circle.
 * Header and favicon.
 */
export function BrandMark({ size = 28, decorative }: Props) {
  const id = useId().replace(/:/g, '');
  const tile = `tile-${id}`;
  const base = `base-${id}`;
  const lit = `lit-${id}`;
  const mono = `mono-${id}`;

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
        <clipPath id={tile}>
          <rect x="0.5" y="0.5" width="31" height="31" rx="8" />
        </clipPath>
        <linearGradient id={base} x1="4" y1="2" x2="26" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0c2637" />
          <stop offset="1" stopColor="#071a2a" />
        </linearGradient>
        <linearGradient id={lit} x1="12" y1="14" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#113349" />
          <stop offset="1" stopColor="#0d2a3e" />
        </linearGradient>
        <linearGradient id={mono} x1="9" y1="8" x2="23" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f2fcff" />
          <stop offset="1" stopColor="#bde9f4" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${tile})`}>
        <rect x="0.5" y="0.5" width="31" height="31" fill={`url(#${base})`} />
        <path d="M0.5 20.5 20.5 0.5H31.5V31.5H0.5Z" fill={`url(#${lit})`} />
        <g fill="#dcf1fb">
          <circle cx="22.5" cy="3.2" r="0.3" opacity="0.3" />
          <circle cx="24.4" cy="2.0" r="0.52" opacity="0.72" />
          <circle cx="26.5" cy="4.4" r="0.34" opacity="0.4" />
          <circle cx="28.7" cy="2.2" r="0.56" opacity="0.78" />
          <circle cx="30.8" cy="4.9" r="0.4" opacity="0.52" />
          <circle cx="23.7" cy="6.5" r="0.3" opacity="0.3" />
          <circle cx="26.1" cy="7.5" r="0.4" opacity="0.46" />
          <circle cx="28.4" cy="9.3" r="0.3" opacity="0.3" />
          <circle cx="30.5" cy="7.4" r="0.5" opacity="0.66" />
          <circle cx="31.0" cy="10.5" r="0.34" opacity="0.4" />
          <circle cx="27.0" cy="11.2" r="0.3" opacity="0.3" />
          <circle cx="29.5" cy="13.4" r="0.3" opacity="0.28" />
        </g>
        <path
          d="M16 7.9 17.94 13.03 23.42 13.29 19.14 16.72 20.58 22.01 16 19 11.42 22.01 12.86 16.72 8.58 13.29 14.06 13.03Z"
          fill={`url(#${mono})`}
        />
        <circle cx="32" cy="32" r="8.2" fill="#10b4d3" />
      </g>
    </svg>
  );
}
