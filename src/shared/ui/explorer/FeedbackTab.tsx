import { useMemo, type ReactNode } from 'react';
import type { ChainInfo } from '../../lib/explorer';
import type { FeedbackStats } from '../../lib/explorer/data/feedbackStats';
import type { AgentDetail } from '../../lib/explorer/data/types';
import { FeedbackList } from './FeedbackList';
import type { ListRow } from './feedbackListTypes';

type Props = {
  agent: AgentDetail;
  chain: ChainInfo;
  stats: FeedbackStats;
  renderReviewer?: ((address: string) => ReactNode) | undefined;
  onDetail?: ((index: number) => void) | undefined;
};

export function FeedbackTab({ agent, chain, stats, renderReviewer, onDetail }: Props) {
  const rows = useMemo<ListRow[]>(
    () => agent.feedback.map((row, index) => ({ row, stats: stats.rows[index], index })),
    [agent.feedback, stats.rows]
  );

  return (
    <FeedbackList rows={rows} chain={chain} renderReviewer={renderReviewer} onDetail={onDetail} />
  );
}
