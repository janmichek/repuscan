import type { ReputationReport } from '../../../lib/explorer/data/reputation/report';
import { funnelRows } from './methodsData';

export function MethodsFunnel({ rep }: { rep: ReputationReport }) {
  return (
    <section className="panel tab-panel methods-funnel-panel">
      <h3>From rows to voices</h3>
      <ul className="meters methods-funnel">
        {funnelRows(rep).map((entry) => (
          <li key={entry.label}>
            <span className="bar-label">
              {entry.label}
              {entry.hint ? <small className="bar-hint muted">{entry.hint}</small> : null}
            </span>
            <span className="bar-track" aria-hidden="true">
              <span
                style={{
                  width: `${rep.funnel.feedback ? (entry.n / rep.funnel.feedback) * 100 : 0}%`,
                }}
              />
            </span>
            <span className="bar-value">{entry.n}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
