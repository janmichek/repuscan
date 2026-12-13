import { ShieldCheck } from 'lucide-react';
import { formatDate } from '../../../lib/explorer';
import type { FeedbackStats } from '../../../lib/explorer/data/feedbackStats';
import type { ReputationReport } from '../../../lib/explorer/data/reputation/report';
import { EmptyState } from '../EmptyState';
import { SeverityIcon } from '../SeverityIcon';

type Props = {
  stats: FeedbackStats;
  rep: ReputationReport;
  /** Oldest block the log scan reached; set only when some rows have no date. */
  since?: number | undefined;
};

export function OverviewSignals({ stats, rep, since }: Props) {
  const hasConcentration = stats.signals.some((signal) => signal.code === 'concentration');

  const findings = rep.findings.filter(
    (finding) => !(hasConcentration && finding.code === 'repeat')
  );

  const rows = [
    ...stats.signals.map((signal) => ({
      key: `sig-${signal.code}`,
      level: signal.level,
      text: signal.text,
    })),
    ...findings.map((finding) => ({
      key: `find-${finding.code}`,
      level: finding.level,
      text: finding.text,
    })),
  ];

  return (
    <section className="panel">
      <h3>Summary</h3>
      <table className="signals">
        <caption className="sr-only">Summary, by severity</caption>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className={`level-${row.level}`}>
              <td className="signal-level">
                <SeverityIcon level={row.level} />
              </td>
              <td>{row.text}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 ? (
        <EmptyState
          compact
          icon={ShieldCheck}
          title="No warning signs"
          hint="Nothing in this feedback trips a signal."
        />
      ) : null}
      {since ? (
        <p className="muted note">
          Dates are available for feedback since {formatDate(since)} (log scan window).
        </p>
      ) : null}
    </section>
  );
}
