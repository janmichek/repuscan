import type { ReviewerSummary } from '../../../shared/lib/explorer';
import { SortHeaderRow, TableWrap, type TableColumn } from '../../../shared/ui';
import { ReviewerRow } from './ReviewerRow';

type Props = {
  rows: ReviewerSummary[];
  columns: TableColumn<ReviewerSummary>[];
  all: boolean;
  sortState: (key: string) => 'asc' | 'desc' | null;
  onToggle: (key: string) => void;
  onOpen: (reviewer: ReviewerSummary, event?: { target: EventTarget | null }) => void;
};

export function ReviewersTable({ rows, columns, all, sortState, onToggle, onOpen }: Props) {
  return (
    <TableWrap>
      <table>
        <thead>
          <SortHeaderRow columns={columns} state={sortState} toggle={onToggle} />
        </thead>
        <tbody>
          {rows.map((reviewer) => (
            <ReviewerRow key={reviewer.address} reviewer={reviewer} all={all} onOpen={onOpen} />
          ))}
        </tbody>
      </table>
    </TableWrap>
  );
}
