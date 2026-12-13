import { Link } from '@tanstack/react-router';
import { KIND_INFO } from '../../../lib/explorer/data/reputation/kinds';
import type { ReputationReport } from '../../../lib/explorer/data/reputation/report';
import { formatPercent } from '../../../lib/explorer';
import { Hint } from '../Hint';

/** One colour per row kind; the bar and its legend share it. */
const KIND_COLOR = new Map<string, string>([
  ['rating', 'var(--accent)'],
  ['outcome', 'var(--chart-1)'],
  ['telemetry', 'var(--mint-stroke)'],
  ['metric', 'var(--chart-2)'],
  ['unknown', 'var(--chart-other)'],
]);

function colorOf(kind: string): string {
  return KIND_COLOR.get(kind) ?? 'var(--chart-3)';
}

export function OverviewKinds({ rep }: { rep: ReputationReport }) {
  const kinds = rep.byKind.filter((entry) => entry.rows > 0);
  const total = kinds.reduce((sum, entry) => sum + entry.rows, 0);
  const shareOf = (rows: number) => (total > 0 ? rows / total : 0);

  return (
    <section className="panel kinds-panel">
      <header className="kinds-head">
        <h3>
          What the values mean
          <small className="muted">
            <Link to="/docs" hash="rating-only">
              only ratings are scored
            </Link>
          </small>
        </h3>
        <span className="kinds-total">{total} rows</span>
      </header>
      {total > 0 ? (
        <div
          className="kind-track"
          role="img"
          aria-label={kinds
            .map((entry) => `${entry.label} ${formatPercent(shareOf(entry.rows))}`)
            .join(', ')}
        >
          {kinds.map((entry) => (
            <span
              key={entry.kind}
              className="kind-segment"
              style={{
                flexGrow: entry.rows,
                background: colorOf(entry.kind),
              }}
            />
          ))}
        </div>
      ) : null}
      <ul className="kind-legend">
        {kinds.map((entry) => (
          <li key={entry.kind}>
            <span
              className="kind-swatch"
              style={{ background: colorOf(entry.kind) }}
              aria-hidden="true"
            />
            <Hint
              text={KIND_INFO[entry.kind].rule}
              docs={entry.kind === 'telemetry' ? 'telemetry' : 'rating-only'}
            >
              <span className="tip">{entry.label}</span>
            </Hint>
            <b>{entry.rows}</b>
            <span className="kind-share">{formatPercent(shareOf(entry.rows))}</span>
          </li>
        ))}
      </ul>
      {rep.counts.outOfScale > 0 ? (
        <p className="muted note">
          {rep.counts.outOfScale} rating row{rep.counts.outOfScale === 1 ? '' : 's'} fall outside
          the scale inferred for the tag and are listed but not scored.{' '}
          <Link to="/docs" hash="off-scale">
            Docs
          </Link>
        </p>
      ) : null}
    </section>
  );
}
