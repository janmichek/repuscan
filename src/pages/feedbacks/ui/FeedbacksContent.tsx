import type { FeedbackEvent } from '../../../shared/lib/explorer';
import { TableSkeleton, columnLabels, numericLabels, type TableColumn } from '../../../shared/ui';
import { FeedbacksTable } from './FeedbacksTable';

type Props = {
  all: boolean;
  columns: TableColumn<FeedbackEvent>[];
  error: string | undefined;
  load: () => Promise<void>;
  loaded: boolean;
  onOpen: (row: FeedbackEvent, event?: { target: EventTarget | null }) => void;
  rows: FeedbackEvent[];
  slug: string;
  sortState: (key: string) => 'asc' | 'desc' | null;
  toggle: (key: string) => void;
};

export function FeedbacksContent({
  all,
  columns,
  error,
  load,
  loaded,
  onOpen,
  rows,
  slug,
  sortState,
  toggle,
}: Props) {
  if (error) {
    return (
      <p className="notice">
        Could not load feedback: {error}{' '}
        <button type="button" onClick={() => void load()}>
          Retry
        </button>
      </p>
    );
  }

  if (!loaded) {
    return (
      <TableSkeleton
        label="Loading feedback"
        headers={columnLabels(columns)}
        numeric={numericLabels(columns)}
      />
    );
  }

  return (
    <FeedbacksTable
      rows={rows}
      columns={columns}
      all={all}
      slug={slug}
      sortState={sortState}
      toggle={toggle}
      onOpen={onOpen}
    />
  );
}
