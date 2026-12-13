import { MessageSquare } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ChainInfo } from '../../lib/explorer';
import { EmptyState } from './EmptyState';
import { FeedbackRow } from './FeedbackRow';
import { SortHeaderRow } from './SortHeaderRow';
import { TableWrap } from './TableWrap';
import { feedbackListColumns } from './feedbackListColumns';
import type { ListRow } from './feedbackListTypes';
import { useTable } from './tableColumns';

type Props = {
  rows: ListRow[];
  chain: ChainInfo;
  renderReviewer?: ((address: string) => ReactNode) | undefined;
  onDetail?: ((index: number) => void) | undefined;
};

export function FeedbackList({ rows, chain, renderReviewer, onDetail }: Props) {
  const hasStats = rows.some((entry) => entry.stats);
  const hasNotes = rows.some((entry) => entry.row.feedbackURI);
  const columns = feedbackListColumns(hasStats, hasNotes);
  const { sorted, state, toggle } = useTable(rows, columns);

  if (rows.length === 0)
    return (
      <EmptyState
        icon={MessageSquare}
        title="No feedback match"
        hint="No row in this view matches what you are looking for."
      />
    );

  return (
    <TableWrap>
      <table className="feedback-table">
        <thead>
          <SortHeaderRow columns={columns} state={state} toggle={toggle} />
        </thead>
        <tbody>
          {sorted.map((entry) => (
            <FeedbackRow
              key={entry.index}
              entry={entry}
              chain={chain}
              hasStats={hasStats}
              hasNotes={hasNotes}
              renderReviewer={renderReviewer}
              onDetail={onDetail}
            />
          ))}
        </tbody>
      </table>
    </TableWrap>
  );
}
