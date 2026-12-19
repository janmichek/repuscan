import type { ReputationReport } from '../../../lib/explorer/data/reputation/report';
import { formatNumber, formatSigned } from '../../../lib/explorer';
import { deltaClass } from './waterfallMeta';
import { ScoreStepRow } from './ScoreStepRow';
import { SectionInfoLink } from './SectionInfoLink';

type Steps = ReputationReport['waterfall'];

function netOf(steps: Steps): number | null {
  const first = steps[0];
  const last = steps[steps.length - 1];

  if (first?.average == null || last?.average == null) return null;

  return last.average - first.average;
}

function rowsText(rows: number | undefined): string {
  return rows === undefined ? '—' : rows.toLocaleString('en-US');
}

export function OverviewWaterfallPanel({ rep }: { rep: ReputationReport }) {
  const steps = rep.waterfall;
  const first = steps[0];
  const last = steps[steps.length - 1];
  const net = netOf(steps);

  return (
    <section className="panel tab-panel score-panel score-build">
      <h3>
        How the score is built
        <SectionInfoLink hash="score" label="How the score is built" />
      </h3>
      <div className="score-build-summary">
        <div className="score-build-stat">
          <span className="score-build-stat-label">Raw average</span>
          <strong className="score-build-stat-value">{formatNumber(first?.average)}</strong>
        </div>
        <span className="score-build-arrow" aria-hidden="true">
          →
        </span>
        <div className="score-build-stat main">
          <span className="score-build-stat-label">Filtered score</span>
          <strong className="score-build-stat-value">{formatNumber(last?.average)}</strong>
        </div>
        <div className="score-build-tail">
          <span className={`${deltaClass(net)} score-build-net`}>{formatSigned(net)}</span>
          <span className="score-build-rows">
            {rowsText(first?.rows)} → {rowsText(last?.rows)} rows
          </span>
        </div>
      </div>
      <ol className="score-steps">
        {steps.map((step, index) => (
          <ScoreStepRow
            key={step.id}
            step={step}
            index={index}
            final={index === steps.length - 1}
          />
        ))}
      </ol>
    </section>
  );
}
