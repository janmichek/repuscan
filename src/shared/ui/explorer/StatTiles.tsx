import { TileBox } from './TileBox';
import type { Tile } from './tileTypes';

type Props = {
  tiles: Tile[];
  /** The reputation score band: one surface with hairline dividers. */
  band?: boolean | undefined;
};

export function StatTiles({ tiles, band }: Props) {
  return (
    <div className={band ? 'tiles tiles-band' : 'tiles'} data-count={Math.min(tiles.length, 6)}>
      {tiles.map((tile) => (
        <TileBox key={tile.label} tile={tile} />
      ))}
    </div>
  );
}
