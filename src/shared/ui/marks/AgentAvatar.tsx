import { useMemo, useState, type ReactNode } from 'react';
import { AVATAR_SHADE, buildAvatarArt, type AvatarArt } from './avatarArt';
import { AgentAvatarGlyph } from './AgentAvatarGlyph';
import { AvatarCometMark } from './AvatarCometMark';
import { AvatarHalftone } from './AvatarHalftone';
import { AvatarSpecks } from './AvatarSpecks';
import { starPath } from './geometry';
import { toDisplayUrl } from '../../lib/explorer/data/metadata';

type Props = {
  image?: string | undefined;
  label: string;
  pending?: boolean | undefined;
  seed?: string | undefined;
  large?: boolean | undefined;
};

type PatternProps = {
  art: AvatarArt;
};

function renderAvatarPattern({ art }: PatternProps) {
  return (
    <svg className="pattern" viewBox="0 0 50 50" aria-hidden="true">
      <rect width="50" height="50" fill={art.bg} />
      <path d={art.shadePath} fill={AVATAR_SHADE} />
      <AvatarHalftone halftone={art.halftone} />
      <AvatarCometMark comet={art.comet} />
      <AvatarSpecks specks={art.specks} />
      {art.stars.map((star) => (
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
      ))}
      <rect
        x="1.2"
        y="1.2"
        width="47.6"
        height="47.6"
        rx="9"
        fill="none"
        stroke={art.accent}
        strokeWidth="1"
      />
    </svg>
  );
}

export function AgentAvatar({ image, label, pending, seed, large }: Props) {
  const [failedSrc, setFailedSrc] = useState<string | undefined>(undefined);
  const art = useMemo(() => buildAvatarArt(seed ?? label), [seed, label]);
  const src = toDisplayUrl(image);
  const showImage = Boolean(src) && src !== failedSrc;

  if (pending)
    return <span className={`avatar skeleton${large ? ' large' : ''}`} aria-hidden="true" />;

  const classes = ['avatar'];

  if (large) classes.push('large');

  if (!showImage) classes.push('letter', 'avatar-art');

  const initial = label.trim().charAt(0).toUpperCase() || '#';
  let face: ReactNode;

  if (showImage && src) {
    face = (
      <img
        src={src}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => {
          setFailedSrc(src);
        }}
      />
    );
  } else {
    face = (
      <>
        {large ? renderAvatarPattern({ art }) : <AgentAvatarGlyph art={art} />}
        <span className="glyph">{initial}</span>
      </>
    );
  }

  return <span className={classes.join(' ')}>{face}</span>;
}
