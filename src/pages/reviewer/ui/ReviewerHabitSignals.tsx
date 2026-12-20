import type { ReactNode } from 'react';
import { LABEL_INFO, type ReviewerLabel } from '../../../shared/lib/explorer';
import { EmptyState, ReviewerChip, SummaryCard } from '../../../shared/ui';

type Props = {
  labels: ReviewerLabel[];
  footer?: ReactNode;
};

export function ReviewerHabitSignals({ labels, footer }: Props) {
  const rows = labels.map((label) => ({
    key: label,
    tone: LABEL_INFO[label].tone,
    lead: <ReviewerChip label={label} />,
    text: LABEL_INFO[label].rule,
  }));

  return (
    <SummaryCard
      title="What its habits say"
      ariaLabel="Reviewer habits, by severity"
      rows={rows}
      className="reviewer-habits"
      empty={
        <EmptyState
          compact
          title="No reviewer rule fired"
          hint="Varied values, more than one agent, no bulk days."
        />
      }
      footer={footer}
    />
  );
}
