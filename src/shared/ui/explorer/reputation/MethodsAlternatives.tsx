import { Fragment } from 'react';
import type { ReputationReport } from '../../../lib/explorer/data/reputation/report';
import { StatTiles } from '../StatTiles';
import { alternativesFor, concentrationMetrics } from './methodsData';

export function MethodsAlternatives({ rep }: { rep: ReputationReport }) {
  return (
    <div className="methods-alternatives">
      <StatTiles tiles={alternativesFor(rep)} />
      <section className="panel tab-panel methods-concentration">
        <h3>Filtered score and concentration</h3>
        <dl className="metric-list methods-metrics">
          {concentrationMetrics(rep).map((metric) => (
            <Fragment key={metric.label}>
              <dt>{metric.label}</dt>
              <dd>
                <b>{metric.value}</b>
                <span className="metric-rule muted">{metric.rule}</span>
              </dd>
            </Fragment>
          ))}
        </dl>
      </section>
    </div>
  );
}
