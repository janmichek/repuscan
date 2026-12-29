import type { ChainInfo, FeedbackEvent } from '../../../shared/lib/explorer';
import { latestFeedbackColumns, useFeedbackOpen } from '../../../shared/ui';
import { ReviewerFeedbackRow } from './ReviewerFeedbackRow';
import { ReviewerTablePanel } from './ReviewerTablePanel';
import { useTablePage } from '../../../shared/lib/explorer';
import { useTable } from '../../../shared/ui';

type Props = { items: FeedbackEvent[]; chain: ChainInfo };

const PAGE_SIZE = 25;

function rowKey(row: FeedbackEvent): string {
  return `${row.chainId ?? 0}:${row.tokenId}:${row.client}:${row.index ?? row.txHash ?? row.feedbackURI ?? ''}`;
}

/** Fallback table for a live window; indexed reviewers page through ReviewerFeedbackPanel. */
export function ReviewerFeedbackTable({ items, chain }: Props) {
  const { sorted, state, toggle, columns } = useTable(items, latestFeedbackColumns(false));
  const paged = useTablePage(sorted, PAGE_SIZE);
  const open = useFeedbackOpen(chain.slug);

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
