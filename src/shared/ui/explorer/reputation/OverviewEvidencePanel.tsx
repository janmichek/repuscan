import type { FeedbackStats } from '../../../lib/explorer/data/feedbackStats';
import type { TrustReport } from '../../../lib/explorer/data/trustReport';
import { formatPercent } from '../../../lib/explorer';
import { Hint } from '../Hint';
import { LADDER_COLOR } from './waterfallMeta';
import { SectionInfoLink } from './SectionInfoLink';

type Props = { report: TrustReport; stats: FeedbackStats };

function coverageOf(stats: FeedbackStats) {
  const total = stats.coverage.total || 1;

  return [
    {
      label: 'Dated',
      n: stats.coverage.dated,
      rule: 'Burst, surge and trend checks need a date.',
      docs: 'coverage' as const,
    },
    {
      label: 'Transaction known',
      n: stats.coverage.withTx,
      rule: 'Lets the Tx detail check who sent and paid for the feedback.',
      docs: 'coverage' as const,
    },
    {
      label: 'Feedback file',
      n: stats.coverage.withUri,
      rule: 'Comment, task or payment proof behind the feedback.',
      docs: 'evidence-ladder' as const,
    },
    {
      label: 'Endpoint named',
      n: stats.coverage.withEndpoint,
      rule: 'Says which service was rated.',
      docs: 'coverage' as const,
    },
  ].map((entry) => ({ ...entry, share: entry.n / total }));
}

function countText(n: number): string {
  return n.toLocaleString('en-US');
}

export function OverviewEvidencePanel({ report, stats }: Props) {
  const coverage = coverageOf(stats);
  const ladderTotal = report.ladder.reduce((sum, rung) => sum + rung.rows, 0);

  return (
    <section className="panel tab-panel score-panel evidence-panel">
      <h3>
        Evidence behind the feedback
        <SectionInfoLink hash="evidence-ladder" label="Evidence behind the feedback" />
      </h3>

      <p className="section-label evidence-section-label">Evidence ladder</p>
      <ul className="evidence-list">
        {report.ladder.map((rung) => {
          const share = ladderTotal ? rung.rows / ladderTotal : 0;
          const width = `${share * 100}%`;

          return (
            <li key={rung.id} className={rung.rows === 0 ? 'is-empty' : undefined}>
              <span className="evidence-label">
                <span className="evidence-name">
                  <span
                    className="evidence-swatch"
                    style={{ background: LADDER_COLOR[rung.id] }}
                    aria-hidden="true"
                  />
                  <Hint text={rung.rule} docs="evidence-ladder">
                    <span className="tip">{rung.label}</span>
                  </Hint>
                </span>
                <small className="evidence-sub">{countText(rung.rows)} rows</small>
              </span>
              <span className="evidence-track" aria-hidden="true">
                <span
                  style={{
                    width,
                    background: LADDER_COLOR[rung.id],
                  }}
                />
              </span>
              <span className="evidence-value">{formatPercent(share)}</span>
            </li>
          );
        })}
      </ul>

      <p className="section-label evidence-section-label">Field coverage</p>
      <ul className="evidence-list">
        {coverage.map((entry) => (
          <li key={entry.label}>
            <span className="evidence-label">
              <span className="evidence-name">
                <Hint text={entry.rule} docs={entry.docs}>
                  <span className="tip">{entry.label}</span>
                </Hint>
              </span>
              <small className="evidence-sub">
                {countText(entry.n)} of {countText(stats.coverage.total)} rows
              </small>
            </span>
            <span className="evidence-track" aria-hidden="true">
              <span style={{ width: `${entry.share * 100}%` }} />
            </span>
            <span className="evidence-value">{formatPercent(entry.share)}</span>
          </li>
        ))}
      </ul>

      <p className="muted note evidence-note">
        The file rung counts a <code>feedbackURI</code>, not whether its payment proof or hash
        verifies. Those checks run per row in Tx detail.
      </p>
    </section>
  );
}
