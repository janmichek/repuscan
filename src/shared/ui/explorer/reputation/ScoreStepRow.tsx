import type { ReputationReport } from '../../../lib/explorer/data/reputation/report';
import { formatNumber, formatSigned } from '../../../lib/explorer';
import { Hint } from '../Hint';
import { deltaClass, STEP_DOCS } from './waterfallMeta';

type Step = ReputationReport['waterfall'][number];

type Props = {
  step: Step;
  index: number;
  final: boolean;
};

export function ScoreStepRow({ step, index, final }: Props) {
  return (
    <li
      className="score-step"
      data-final={final || undefined}
      data-empty={step.average === null || undefined}
    >
      <span className="score-step-index" aria-hidden="true">
        {String(index + 1).padStart(2, '0')}
      </span>
      <div className="score-step-body">
        <Hint text={step.rule} docs={STEP_DOCS.get(step.id) ?? 'metrics'}>
          <span className="tip score-step-label">{step.label}</span>
        </Hint>
        <span className="score-step-rows">
          {step.rows.toLocaleString('en-US')} row{step.rows === 1 ? '' : 's'}
        </span>
      </div>
      <span className="score-step-score">{formatNumber(step.average)}</span>
      <span className={deltaClass(step.delta)}>{formatSigned(step.delta)}</span>
    </li>
  );
}
