import { Users } from 'lucide-react';
import type { ReviewerSummary } from '../../../shared/lib/explorer';
import { EmptyState, Pagination, type TableColumn } from '../../../shared/ui';
import { ReviewersTable } from './ReviewersTable';

type Props = {
  rows: ReviewerSummary[];
  columns: TableColumn<ReviewerSummary>[];
  all: boolean;
  page: number;
  pageSize: number;
  hasMore: boolean;
  total?: number | undefined;
  loading: boolean;
  sortState: (key: string) => 'asc' | 'desc' | null;
  onToggle: (key: string) => void;
  onOpen: (reviewer: ReviewerSummary, event?: { target: EventTarget | null }) => void;
  onPage: (page: number) => void;
};

export function ReviewersContent({
  rows,
  columns,
  all,
  page,
  pageSize,
  hasMore,
  total,
  loading,
  sortState,
  onToggle,
  onOpen,
  onPage,
}: Props) {
  return (
    <>
      {rows.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No reviewers"
          hint="No reviewer appears in the loaded feedback."
        />
      ) : (
        <ReviewersTable
          rows={rows}
          columns={columns}
          all={all}
          sortState={sortState}
          onToggle={onToggle}
          onOpen={onOpen}
        />
      )}

      <Pagination
        page={page}
        pageSize={pageSize}
        hasMore={hasMore}
        total={total}
        loading={loading}
        onPage={onPage}
      />
    </>
  );
}
