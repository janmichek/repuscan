import type { AvatarComet } from './avatarComet';

type Props = {
  comet: AvatarComet;
};

/** A small bright comet head with a tapered tail, seeded into an open corner. */
export function AvatarCometMark({ comet }: Props) {
  const dx = Math.cos(comet.angle);
  const dy = Math.sin(comet.angle);
  const nx = -dy;
  const ny = dx;
  const tipX = comet.x + dx * comet.tail;
  const tipY = comet.y + dy * comet.tail;
  const leftX = comet.x + nx * comet.width;
  const leftY = comet.y + ny * comet.width;
  const rightX = comet.x - nx * comet.width;
  const rightY = comet.y - ny * comet.width;
  const c1x = comet.x + dx * comet.tail * 0.45 + nx * comet.width * 0.55;
  const c1y = comet.y + dy * comet.tail * 0.45 + ny * comet.width * 0.55;
  const c2x = comet.x + dx * comet.tail * 0.45 - nx * comet.width * 0.55;
  const c2y = comet.y + dy * comet.tail * 0.45 - ny * comet.width * 0.55;
  const tail = `M${leftX} ${leftY} Q${c1x} ${c1y} ${tipX} ${tipY} Q${c2x} ${c2y} ${rightX} ${rightY} Z`;

  return (
    <g className="avatar-comet">
      <path d={tail} fill={comet.fill} opacity={comet.opacity} />
      <circle cx={comet.x} cy={comet.y} r={comet.head} fill={comet.fill} />
    </g>
  );
}
