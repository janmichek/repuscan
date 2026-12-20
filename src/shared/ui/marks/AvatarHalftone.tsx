import { useId } from 'react';
import type { AvatarHalftone as Halftone } from './avatarHalftoneArt';

type Props = {
  halftone: Halftone;
};

/** Seeded dot-grid patch shared by the compact glyph and the large pattern. */
export function AvatarHalftone({ halftone }: Props) {
  const id = useId().replace(/:/g, '');
  const dots = `avatar-dots-${id}`;
  const clip = `avatar-patch-${id}`;

  return (
    <>
      <defs>
        <pattern
          id={dots}
          width={halftone.spacing}
          height={halftone.spacing}
          patternUnits="userSpaceOnUse"
          patternTransform={`rotate(${halftone.rot})`}
        >
          <circle
            cx={halftone.spacing / 2}
            cy={halftone.spacing / 2}
            r={halftone.dot}
            fill={halftone.fill}
          />
        </pattern>
        <clipPath id={clip}>
          <circle cx={halftone.cx} cy={halftone.cy} r={halftone.radius} />
        </clipPath>
      </defs>
      <rect
        width="50"
        height="50"
        fill={`url(#${dots})`}
        clipPath={`url(#${clip})`}
        opacity={halftone.opacity}
      />
    </>
  );
}
