import { useMemo } from 'react';
import { hashText } from './hash';
import { buildArt } from './identiconArt';

type Props = {
  address: string;
  size?: number | undefined;
};

function halfPath(cx: number, cy: number, r: number): string {
  return `M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy} Z`;
}

export function AddressIdenticon({ address, size = 16 }: Props) {
  const art = useMemo(() => buildArt(address), [address]);

  const uid = useMemo(() => `identicon-${hashText(address).toString(36)}`, [address]);

  const ring = art.ring;
  const angle = (ring.start * Math.PI) / 180;
  const ringCx = 32 + Math.cos(angle) * ring.radius;
  const ringCy = 32 + Math.sin(angle) * ring.radius;
  const ringPath = `M${-ring.halfWidth} 0 Q0 ${-ring.depth} ${ring.halfWidth} 0`;

  return (
    <span className="addr-identicon" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 64 64">
        <defs>
          <pattern
            id={`${uid}-dots`}
            width={art.halftone.spacing}
            height={art.halftone.spacing}
            patternUnits="userSpaceOnUse"
            patternTransform={`rotate(${art.halftone.rot})`}
          >
            <circle
              cx={art.halftone.spacing / 2}
              cy={art.halftone.spacing / 2}
              r={art.halftone.dot}
              fill={art.halftone.fill}
            />
          </pattern>
          <clipPath id={`${uid}-clip`}>
            <circle cx={art.halftone.cx} cy={art.halftone.cy} r={art.halftone.radius} />
          </clipPath>
        </defs>
        <rect width="64" height="64" fill={art.bg} />
        <path d={art.shadePath} fill={art.shade} />
        {art.motifs.map((motif) =>
          motif.kind === 'half' ? (
            <path
              key={motif.key}
              d={halfPath(motif.cx, motif.cy, motif.r)}
              fill={motif.fill}
              transform={`rotate(${motif.rot} ${motif.cx} ${motif.cy})`}
            />
          ) : (
            <ellipse
              key={motif.key}
              cx={motif.cx}
              cy={motif.cy}
              rx={motif.rx}
              ry={motif.ry}
              fill={motif.fill}
              transform={`rotate(${motif.rot} ${motif.cx} ${motif.cy})`}
            />
          )
        )}
        <rect width="64" height="64" fill={`url(#${uid}-dots)`} clipPath={`url(#${uid}-clip)`} />
        <path
          d={ringPath}
          transform={`translate(${ringCx} ${ringCy}) rotate(${ring.start + 90})`}
          fill="none"
          stroke={ring.fill}
          strokeWidth={ring.width}
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
