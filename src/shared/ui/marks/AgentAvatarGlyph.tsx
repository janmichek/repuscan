import { AVATAR_SHADE, type AvatarArt } from './avatarArt';
import { AvatarCometMark } from './AvatarCometMark';
import { AvatarHalftone } from './AvatarHalftone';
import { AvatarSpecks } from './AvatarSpecks';
import { starPath } from './geometry';

type Props = {
  art: AvatarArt;
};

/** The compact tile: seeded night sky, a comet and a few bright stars. */
export function AgentAvatarGlyph({ art }: Props) {
  return (
    <svg className="avatar-glyph-art" viewBox="0 0 50 50" aria-hidden="true">
      <rect width="50" height="50" fill={art.bg} />
      <path d={art.shadePath} fill={AVATAR_SHADE} opacity="0.5" />
      <AvatarHalftone halftone={art.halftone} />
      <AvatarCometMark comet={art.comet} />
      <AvatarSpecks specks={art.specks.slice(0, 2)} />
      {art.stars.map((star) =>
        star.compact ? (
          <path
            key={star.key}
            d={starPath({
              cx: star.x,
              cy: star.y,
              outer: star.outer,
              inner: star.inner,
              rotation: star.rotation,
            })}
            fill={star.fill}
            opacity={star.opacity}
          />
        ) : null
      )}
    </svg>
  );
}
