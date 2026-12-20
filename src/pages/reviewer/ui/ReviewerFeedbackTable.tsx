import { useNavigate } from '@tanstack/react-router';
import type { ChainInfo, FeedbackEvent } from '../../../shared/lib/explorer';
import { latestFeedbackColumns, useTable } from '../../../shared/ui';
import { ReviewerFeedbackRow } from './ReviewerFeedbackRow';
import { ReviewerTablePanel } from './ReviewerTablePanel';
import { openReviewerAgent } from './openReviewerAgent';
import { useTablePage } from '../../../shared/lib/explorer';

type Props = { items: FeedbackEvent[]; chain: ChainInfo };

const PAGE_SIZE = 25;

function rowKey(row: FeedbackEvent): string {
  return `${row.chainId ?? 0}:${row.tokenId}:${row.client}:${row.index ?? row.txHash ?? ''}`;
}

export function ReviewerFeedbackTable({ items, chain }: Props) {
  const navigate = useNavigate();
  const { sorted, state, toggle, columns } = useTable(items, latestFeedbackColumns(false));
  const paged = useTablePage(sorted, PAGE_SIZE);
  const open = openReviewerAgent(navigate, chain.slug);

  function onToggle(key: string) {
    paged.resetPage();
    toggle(key);
  }

  return (
    <ReviewerTablePanel
      tableClassName="reviewer-feedback-table"
      columns={columns}
      sortState={state}
      onToggle={onToggle}
      paged={paged}
    >
      {paged.rows.map((row) => (
        <ReviewerFeedbackRow key={rowKey(row)} row={row} chain={chain} onOpen={open} />
      ))}
    </ReviewerTablePanel>
  );
}
