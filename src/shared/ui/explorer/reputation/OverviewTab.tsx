import type { FeedbackStats } from '../../../lib/explorer/data/feedbackStats';
import type { ReputationReport } from '../../../lib/explorer/data/reputation/report';
import type { TrustReport } from '../../../lib/explorer/data/trustReport';
import type { Feedback } from '../../../lib/explorer/data/types';
import { OverviewCharts } from './OverviewCharts';
import { OverviewKinds } from './OverviewKinds';
import { OverviewSignals } from './OverviewSignals';
import { OverviewTelemetry } from './OverviewTelemetry';
import { OverviewWaterfall } from './OverviewWaterfall';

type Props = {
  feedback: Feedback[];
  stats: FeedbackStats;
  report: TrustReport;
  rep: ReputationReport;
  /** Oldest block the log scan reached; only some rows carry a date. */
  since?: number | undefined;
};

export function OverviewTab({ feedback, stats, report, rep, since }: Props) {
  // Only rows inside the scan window are dated; say so only when that leaves gaps.
  const undated = feedback.some((row) => row.createdAt === undefined);

  return (
    <div className="overview tab-sheet">
      <OverviewKinds rep={rep} />
      <OverviewSignals stats={stats} rep={rep} since={undated ? since : undefined} />
      <OverviewCharts feedback={feedback} stats={stats} rep={rep} />
      <OverviewWaterfall rep={rep} report={report} stats={stats} />
      <OverviewTelemetry rep={rep} />
    </div>
  );
}
