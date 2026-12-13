import { MessageSquare } from 'lucide-react';
import type { ChainInfo, FeedbackEvent } from '../../../shared/lib/explorer';
import {
  EmptyState,
  SortHeaderRow,
  latestFeedbackColumns,
  useTable,
  TableWrap,
} from '../../../shared/ui';
import { NetworkLatestRow } from './NetworkLatestRow';

export function NetworkLatest({ rows, chain }: { rows: FeedbackEvent[]; chain: ChainInfo }) {
  const { sorted, state, toggle, columns } = useTable(rows, latestFeedbackColumns(true));

  if (rows.length === 0)
    return (
      <EmptyState
        icon={MessageSquare}
        title="No feedback"
        hint="This chain has no feedback rows yet."
      />
    );

  return (
    <TableWrap>
      <table>
        <thead>
          <SortHeaderRow columns={columns} state={state} toggle={toggle} />
        </thead>
        <tbody>
          {sorted.map((row) => (
            <NetworkLatestRow
              key={`${row.chainId ?? 0}:${row.tokenId}:${row.client}:${row.index ?? row.feedbackURI ?? 'row'}`}
              row={row}
              chain={chain}
            />
          ))}
        </tbody>
      </table>
    </TableWrap>
  );
}
