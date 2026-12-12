import type { OwnerEntry } from '../../../shared/lib/explorer';
import { TableSkeleton } from '../../../shared/ui';
import { OwnersPager } from './OwnersPager';
import { OwnersTable } from './OwnersTable';

type Props = {
  owners: OwnerEntry[] | undefined;
  loading: boolean;
  error: string | undefined;
  headers: string[];
  slug: string;
  showNetworks: boolean;
  page: number;
  pageSize: number;
  total: number | undefined;
  hasMore: boolean;
  onRetry: () => void;
};

function emptyMessage(page: number): string {
  return page > 0 ? 'No owners on this page.' : 'No owners found in the indexed agents.';
}

export function OwnersResults({
  owners,
  loading,
  error,
  headers,
  slug,
  showNetworks,
  page,
  pageSize,
  total,
  hasMore,
  onRetry,
}: Props) {
  if (error) {
    return (
      <p className="notice">
        Could not load owners: {error}{' '}
        <button type="button" onClick={onRetry}>
          Retry
        </button>
      </p>
    );
  }

  if (loading || !owners) {
    return (
      <TableSkeleton
        label="Loading owners"
        headers={headers}
        numeric={['Agents', 'Newest agent']}
      />
    );
  }

  const pager =
    total !== undefined ? (
      <OwnersPager
        slug={slug}
        page={page}
        pageSize={pageSize}
        total={total}
        hasMore={hasMore}
        loading={loading}
      />
    ) : null;

  if (owners.length === 0) {
    return (
      <div className="table-zone">
        <p className="state muted">{emptyMessage(page)}</p>
        {pager}
      </div>
    );
  }

  return (
    <div className="table-zone">
      <OwnersTable owners={owners} slug={slug} showNetworks={showNetworks} />
      {pager}
    </div>
  );
}
