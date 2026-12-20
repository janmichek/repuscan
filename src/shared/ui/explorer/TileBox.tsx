import type { ReactNode } from 'react';
import { Hint } from './Hint';
import { ScoreRing } from './ScoreRing';
import { TileHint } from './TileHint';
import { TileMeterView } from './TileMeterView';
import { TileValue } from './TileValue';
import type { Tile } from './tileTypes';

function tileClass(tile: Tile): string {
  let name = 'tile';

  if (tile.tone) name += ` tone-${tile.tone}`;

  if (tile.meter) name += ' has-meter';

  return name;
}

/** The main score tile's gauge becomes the ring; every other meter stays a bar. */
function scoreOf(tile: Tile): number | null {
  if (tile.tone !== 'main') return null;

  if (tile.meter?.kind !== 'gauge') return null;

  return tile.meter.value;
}

function mainRow(tile: Tile, score: number | null) {
  if (score === null) return <TileValue tile={tile} />;

  return (
    <div className="tile-main-row">
      <div className="score-ring-box">
        <ScoreRing value={score} />
        <TileValue tile={tile} />
      </div>
    </div>
  );
}

function meterRow(tile: Tile, score: number | null): ReactNode {
  if (score !== null || !tile.meter || tile.loading) return null;

  return (
    <div className="tile-meter" aria-hidden="true">
      <TileMeterView meter={tile.meter} />
    </div>
  );
}

export function TileBox({ tile }: { tile: Tile }) {
  const score = scoreOf(tile);

  const box = (
    <div className={tileClass(tile)} tabIndex={tile.title ? 0 : undefined}>
      <div className="tile-label">{tile.label}</div>
      {mainRow(tile, score)}
      <TileHint tile={tile} />
      {meterRow(tile, score)}
    </div>
  );

  if (!tile.title) return box;

  return (
    <Hint text={tile.title} docs={tile.docs}>
      {box}
    </Hint>
  );
}
