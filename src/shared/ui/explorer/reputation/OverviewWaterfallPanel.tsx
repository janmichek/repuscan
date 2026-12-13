import { Link } from '@tanstack/react-router';
import type { ReputationReport } from '../../../lib/explorer/data/reputation/report';
import { formatNumber, formatSigned } from '../../../lib/explorer';
import { deltaClass } from './waterfallMeta';
import { ScoreStepRow } from './ScoreStepRow';

type Steps = ReputationReport['waterfall'];

function netOf(steps: Steps): number | null {
  const first = steps[0];
  const last = steps[steps.length - 1];

  if (first?.average == null || last?.average == null) return null;

  return last.average - first.average;
}

export function OverviewWaterfallPanel({ rep }: { rep: ReputationReport }) {
  const steps = rep.waterfall;
  const first = steps[0];
  const last = steps[steps.length - 1];
  const net = netOf(steps);
  const maxDelta = Math.max(0.01, ...steps.map((step) => Math.abs(step.delta ?? 0)));

  return (
    <section className="panel score-panel score-build">
      <header className="score-build-head">
        <h3>
          How the score is built
          <small className="muted">
            <Link to="/docs" hash="score">
              how it works
            </Link>
          </small>
        </h3>
        <div className="score-build-summary">
          <div className="score-build-score">
            <span className="score-build-start">{formatNumber(first?.average)}</span>
            <span className="score-build-arrow" aria-hidden="true">
              →
            </span>
            <strong className="score-build-final">{formatNumber(last?.average)}</strong>
            <span className={`${deltaClass(net)} score-build-net`}>{formatSigned(net)}</span>
          </div>
          <span className="score-build-rows">
            {first?.rows ?? '—'} → {last?.rows ?? '—'} rows
          </span>
        </div>
      </header>
      <ol className="score-steps">
        {steps.map((step, index) => (
          <ScoreStepRow
            key={step.id}
            step={step}
            index={index}
            maxDelta={maxDelta}
            final={index === steps.length - 1}
          />
        ))}
      </ol>
    </section>
  );
}
