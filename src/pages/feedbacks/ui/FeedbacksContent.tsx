import type { FeedbackEvent } from '../../../shared/lib/explorer';
import { TableSkeleton } from '../../../shared/ui';
import { FeedbacksTable } from './FeedbacksTable';
import { feedbackHeaders } from './feedbacksFacts';

type Props = {
  all: boolean;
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
      <TableSkeleton label="Loading feedback" headers={feedbackHeaders(all)} numeric={['Value']} />
    );
  }

  return (
    <FeedbacksTable
      rows={rows}
      all={all}
      slug={slug}
      sortState={sortState}
      toggle={toggle}
      onOpen={onOpen}
    />
  );
}
