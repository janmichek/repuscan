import type { ReactNode } from 'react';
import { TileBox } from './TileBox';
import type { Tile } from './tileTypes';

type Props = {
  tiles: Tile[];
  /** The reputation score band: one surface with hairline dividers. */
  band?: boolean | undefined;
  /** One more card after the tiles, e.g. the kinds strip. */
  extra?: ReactNode;
};

export function StatTiles({ tiles, band, extra }: Props) {
  return (
    <div className={band ? 'tiles tiles-band' : 'tiles'} data-count={Math.min(tiles.length, 6)}>
      {tiles.map((tile) => (
        <TileBox key={tile.label} tile={tile} />
      ))}
      {extra}
    </div>
  );
}
