import type { ReputationReport } from '../../../lib/explorer/data/reputation/report';
import { formatNumber, formatSigned } from '../../../lib/explorer';
import { Hint } from '../Hint';
import { deltaClass, STEP_DOCS } from './waterfallMeta';

type Step = ReputationReport['waterfall'][number];

type Props = {
  step: Step;
  index: number;
  maxDelta: number;
  final: boolean;
};

/** Share of the half-rail a delta of `maxDelta` fills. */
function railShare(delta: number | null, maxDelta: number): number {
  if (delta === null || maxDelta <= 0) return 0;

  return Math.min(50, (Math.abs(delta) / maxDelta) * 50);
}

export function ScoreStepRow({ step, index, maxDelta, final }: Props) {
  const delta = step.delta;
  const share = railShare(delta, maxDelta);
  const moved = delta !== null && Math.abs(delta) > 0.005;

  return (
    <li className="score-step" data-final={final || undefined}>
      <span className="score-step-index" aria-hidden="true">
        {String(index + 1).padStart(2, '0')}
      </span>
      <div className="score-step-body">
        <div className="score-step-top">
          <Hint text={step.rule} docs={STEP_DOCS.get(step.id) ?? 'metrics'}>
            <span className="tip score-step-label">{step.label}</span>
          </Hint>
          <span className="score-step-rows">
            {step.rows} row{step.rows === 1 ? '' : 's'}
          </span>
        </div>
        <span className="score-step-rail" aria-hidden="true">
          <span className="score-step-zero" />
          {moved ? (
            <span
              className={`score-step-bar ${delta > 0 ? 'up' : 'down'}`}
              style={{ width: `${share}%` }}
            />
          ) : (
            <span className="score-step-flat" />
          )}
        </span>
      </div>
      <span className="score-step-score">{formatNumber(step.average)}</span>
      <span className={deltaClass(delta)}>{step.id === 'all' ? '' : formatSigned(delta)}</span>
    </li>
  );
}
