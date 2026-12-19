import { Fragment } from 'react';
import type { ReputationReport } from '../../../lib/explorer/data/reputation/report';
import { formatNumber, formatPercent } from '../../../lib/explorer';

export function MethodsResponsiveness({ rep }: { rep: ReputationReport }) {
  const lag = rep.responsiveness.medianLagDays;

  return (
    <section className="panel tab-panel methods-responsiveness">
      <h3>
        Responsiveness <small className="muted">how often a low rating gets an answer</small>
      </h3>
      <dl className="metric-list methods-metrics">
        <Fragment>
          <dt>Low ratings</dt>
          <dd>
            <b>{rep.responsiveness.lowRatings}</b>
            <span className="metric-rule muted">at or below half of their scale</span>
          </dd>
        </Fragment>
        <Fragment>
          <dt>Answered</dt>
          <dd>
            <b>{formatPercent(rep.responsiveness.share)}</b>
            <span className="metric-rule muted">of them carry a response</span>
          </dd>
        </Fragment>
        <Fragment>
          <dt>Median lag</dt>
          <dd>
            <b>{lag === null ? '—' : `${formatNumber(lag)} days`}</b>
            <span className="metric-rule muted">to the first answer</span>
          </dd>
        </Fragment>
        <Fragment>
          <dt>Who replies</dt>
          <dd>
            <b>
              {rep.responsiveness.ownerReplies} / {rep.responsiveness.thirdPartyReplies}
            </b>
            <span className="metric-rule muted">owner or agent wallet / anyone else</span>
          </dd>
        </Fragment>
      </dl>
    </section>
  );
}
