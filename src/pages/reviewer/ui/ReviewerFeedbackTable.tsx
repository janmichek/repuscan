import { useNavigate } from '@tanstack/react-router';
import type { ChainInfo, FeedbackEvent } from '../../../shared/lib/explorer';
import { SortHeaderRow, latestFeedbackColumns, useTable, TableWrap } from '../../../shared/ui';
import { ReviewerFeedbackRow } from './ReviewerFeedbackRow';
import { openReviewerAgent } from './openReviewerAgent';

type Props = { items: FeedbackEvent[]; chain: ChainInfo };

function rowKey(row: FeedbackEvent): string {
  return `${row.chainId ?? 0}:${row.tokenId}:${row.client}:${row.index ?? row.txHash ?? ''}`;
}

export function ReviewerFeedbackTable({ items, chain }: Props) {
  const navigate = useNavigate();
  const { sorted, state, toggle, columns } = useTable(items, latestFeedbackColumns(false));
  const open = openReviewerAgent(navigate, chain.slug);

  return (
    <section className="panel">
      <h3>Latest Feedback</h3>
      <TableWrap>
        <table>
          <thead>
            <SortHeaderRow columns={columns} state={state} toggle={toggle} />
          </thead>
          <tbody>
            {sorted.slice(0, 50).map((row) => (
              <ReviewerFeedbackRow key={rowKey(row)} row={row} chain={chain} onOpen={open} />
            ))}
          </tbody>
        </table>
      </TableWrap>
    </section>
  );
}
