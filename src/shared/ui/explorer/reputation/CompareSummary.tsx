import { formatNumber } from '../../../lib/explorer';
import type { ScanScore } from '../../../lib/explorer/data/scan';
import type { Feedback } from '../../../lib/explorer/data/types';
import { StatTiles } from '../StatTiles';
import type { Tile } from '../tileTypes';

type Props = {
  scan: ScanScore;
  feedback: Feedback[];
  raw: number | null;
  trusted: number | null;
};

export function CompareSummary({ scan, feedback, raw, trusted }: Props) {
  const tiles: Tile[] = [
    {
      label: '8004scan overall',
      value: formatNumber(scan.total),
      hint: 'rates the whole listing',
    },
    {
      label: 'Its feedback average',
      value: formatNumber(scan.feedback?.average),
      hint: `plain mean, ${scan.feedback?.count ?? '?'} rows`,
    },
    {
      label: 'Raw on-chain here',
      value: formatNumber(raw),
      hint: `${feedback.length} rows read`,
    },
    {
      label: 'Filtered here',
      value: formatNumber(trusted),
      hint: 'one vote per wallet, ratings only',
      tone: 'main',
    },
  ];

  return (
    <section className="panel tab-panel compare-summary">
      <h3>
        Side by side <small className="muted">8004scan next to this explorer</small>
      </h3>
      <StatTiles tiles={tiles} />
    </section>
  );
}
