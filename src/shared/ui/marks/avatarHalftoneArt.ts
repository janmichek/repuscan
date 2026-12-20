import { nextHash, pickColor } from './hash';

const HALFTONE_FILLS = ['#a5f3fc', '#e0f2fe', '#5eead4', '#c7d2fe'] as const;

export type AvatarHalftone = {
  fill: string;
  cx: number;
  cy: number;
  radius: number;
  spacing: number;
  dot: number;
  rot: number;
  opacity: number;
};

type HalftoneBuild = {
  halftone: AvatarHalftone;
  state: number;
};

export function buildAvatarHalftone(seedState: number): HalftoneBuild {
  let state = seedState;
  const fillPick = pickColor(HALFTONE_FILLS, state);
  const cornerHash = nextHash(fillPick.state);
  const cxHash = nextHash(cornerHash);
  const cyHash = nextHash(cxHash);
  const radiusHash = nextHash(cyHash);
  const spacingHash = nextHash(radiusHash);
  const rotHash = nextHash(spacingHash);
  const dotHash = nextHash(rotHash);
  const opacityHash = nextHash(dotHash);
  const corner = cornerHash % 4;
  const nearLeft = corner === 0 || corner === 3;
  const nearTop = corner < 2;

  return {
    halftone: {
      fill: fillPick.color,
      cx: (nearLeft ? 10 : 40) + ((cxHash % 9) - 4),
      cy: (nearTop ? 10 : 40) + ((cyHash % 9) - 4),
      radius: 12 + (radiusHash % 6),
      spacing: 4.4 + (spacingHash % 5) * 0.3,
      dot: 0.55 + (dotHash % 5) * 0.1,
      rot: rotHash % 74,
      opacity: 0.38 + (opacityHash % 16) / 100,
    },
    state: opacityHash,
  };
}
