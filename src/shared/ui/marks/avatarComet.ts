import type { AvatarHalftone } from './avatarHalftoneArt';
import { nextHash } from './hash';

export type AvatarComet = {
  x: number;
  y: number;
  head: number;
  tail: number;
  width: number;
  angle: number;
  fill: string;
  opacity: number;
};

type CometBuild = { comet: AvatarComet; state: number };

type Point = { x: number; y: number };

const CORNERS = [
  { index: 0, x: 11, y: 11, angle: 225 },
  { index: 1, x: 39, y: 11, angle: 315 },
  { index: 2, x: 11, y: 39, angle: 135 },
  { index: 3, x: 39, y: 39, angle: 45 },
] as const;

export function halftoneCorner(halftone: AvatarHalftone): number {
  return (halftone.cx < 25 ? 0 : 1) + (halftone.cy < 25 ? 0 : 2);
}

export function buildAvatarComet(seedState: number, fill: string, avoidCorner: number): CometBuild {
  let state = nextHash(seedState);
  const options = CORNERS.filter((corner) => corner.index !== avoidCorner);
  const corner = options[state % options.length] ?? CORNERS[0];
  const jitterX = nextHash(state);
  const jitterY = nextHash(jitterX);
  const sizeHash = nextHash(jitterY);
  const tailHash = nextHash(sizeHash);
  const opacityHash = nextHash(tailHash);
  const head = 2 + (sizeHash % 4) * 0.2;
  const tail = 7 + (tailHash % 3);

  return {
    comet: {
      x: corner.x + ((jitterX % 3) - 1) * 0.8,
      y: corner.y + ((jitterY % 3) - 1) * 0.8,
      head,
      tail,
      width: head * 1.15,
      angle: (corner.angle * Math.PI) / 180,
      fill,
      opacity: 0.5 + (opacityHash % 18) / 100,
    },
    state: nextHash(opacityHash),
  };
}

function segmentDistance(point: Point, start: Point, end: Point): number {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSq = dx * dx + dy * dy;

  const t =
    lengthSq === 0
      ? 0
      : Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSq));

  const x = start.x + t * dx;

  const y = start.y + t * dy;

  return Math.hypot(point.x - x, point.y - y);
}

/** True when another object at x/y with radius stays clear of the comet. */
export function clearOfComet(comet: AvatarComet, x: number, y: number, radius: number): boolean {
  if (Math.hypot(x - comet.x, y - comet.y) < radius + comet.head + 1.3) return false;

  const endX = comet.x + Math.cos(comet.angle) * comet.tail;
  const endY = comet.y + Math.sin(comet.angle) * comet.tail;

  return (
    segmentDistance({ x, y }, { x: comet.x, y: comet.y }, { x: endX, y: endY }) >
    radius + comet.width + 1.1
  );
}
