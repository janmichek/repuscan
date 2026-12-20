import { formatDate } from '../../../lib/explorer';
import type { FeedbackStats } from '../../../lib/explorer/data/feedbackStats';
import type { ReputationReport } from '../../../lib/explorer/data/reputation/report';
import { SummaryCard } from '../SummaryCard';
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
      tone: signal.level,
      lead: <SeverityIcon level={signal.level} />,
      text: signal.text,
    })),
    ...findings.map((finding) => ({
      key: `find-${finding.code}`,
      tone: finding.level,
      lead: <SeverityIcon level={finding.level} />,
      text: finding.text,
    })),
  ];

  return (
    <SummaryCard
      title="Summary"
      ariaLabel="Summary, by severity"
      rows={rows}
      empty={
        <EmptyState
          compact
          title="No warning signs"
          hint="Nothing in this feedback trips a signal."
        />
      }
      footer={
        since ? (
          <p className="muted note">
            Dates are available for feedback since {formatDate(since)} (log scan window).
          </p>
        ) : undefined
      }
    />
  );
}
