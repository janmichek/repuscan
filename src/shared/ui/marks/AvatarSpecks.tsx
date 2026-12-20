import type { AvatarArt } from './avatarArt';

type Props = {
  specks: AvatarArt['specks'];
};

/** Tiny background stars shared by the compact glyph and the large pattern. */
export function AvatarSpecks({ specks }: Props) {
  return (
    <>
      {specks.map((speck) => (
        <circle
          key={speck.key}
          cx={speck.x}
          cy={speck.y}
          r={speck.r}
          fill={speck.fill}
          opacity={speck.opacity}
        />
      ))}
    </>
  );
}
