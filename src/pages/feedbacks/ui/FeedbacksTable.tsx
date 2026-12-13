import { MessageSquare } from 'lucide-react';
import type { FeedbackEvent } from '../../../shared/lib/explorer';
import { EmptyState, SortHeaderRow, TableWrap, type TableColumn } from '../../../shared/ui';
import { FeedbacksTableRow } from './FeedbacksTableRow';

type Props = {
  rows: FeedbackEvent[];
  columns: TableColumn<FeedbackEvent>[];
  all: boolean;
  slug: string;
  sortState: (key: string) => 'asc' | 'desc' | null;
  toggle: (key: string) => void;
  onOpen: (row: FeedbackEvent, event?: { target: EventTarget | null }) => void;
};

export function FeedbacksTable({ rows, columns, all, slug, sortState, toggle, onOpen }: Props) {
  if (rows.length === 0)
    return (
      <EmptyState
        icon={MessageSquare}
        title="No feedback found"
        hint="These networks have no feedback in the current window."
      />
    );

  return (
    <TableWrap>
      <table>
        <thead>
          <SortHeaderRow columns={columns} state={sortState} toggle={toggle} />
        </thead>
        <tbody>
          {rows.map((row) => (
            <FeedbacksTableRow
              key={`${row.chainId ?? 0}:${row.tokenId}:${row.client}:${row.index ?? row.feedbackURI ?? row.tag1 ?? 'row'}`}
              row={row}
              slug={slug}
              all={all}
              onOpen={onOpen}
            />
          ))}
        </tbody>
      </table>
    </TableWrap>
  );
}
