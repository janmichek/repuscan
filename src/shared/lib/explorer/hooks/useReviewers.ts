import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';
import { fetchReviewers, type ReviewerListQuery } from '../../../api';
import { reviewerDirectory } from '../data/directory';
import { scopeIndexState } from '../data/freshness';
import type { ReviewerSummary } from '../data/reviewerProfile';
import { useFeedRows } from './useFeedRows';
import { useNetworksStatus } from './useNetworksStatus';
import type { Scope } from './useScope';

function clampedPage(page: number): number {
  if (!Number.isFinite(page)) return 0;

  return Math.min(10_000, Math.max(0, Math.trunc(page)));
}

function reviewerQuery(scope: Scope, page: number, pageSize: number): ReviewerListQuery {
  const params: ReviewerListQuery = { page: clampedPage(page), pageSize };
  const first = scope.chains[0];

  if (first) params.env = first.testnet ? 'testnet' : 'mainnet';

  if (!scope.all && first) params.chain = first.chainId;

  return params;
}

type ReviewerDirectory = {
  items: ReviewerSummary[];
  /** Known reviewer total; absent on the live fallback. */
  total?: number | undefined;
  /** Feedback rows in scope. */
  reviews: number;
  /** Reviewers in scope with at least one flag. */
  flagged: number;
  /** Reviewers in the loaded window; only set when the index cannot serve. */
  knownReviewers?: number | undefined;
  /** True when the rows are a bounded live window rather than the index. */
  sampled: boolean;
  /** True when the index served the page but is past its freshness policy. */
  stale: boolean;
  /** Seconds since the least recently synced indexed chain. */
  staleSeconds: number;
  /** Why the index request failed while the index itself was available. */
  indexError?: string | undefined;
  /** Re-asks the index, so a failed request is not reported as an absent index. */
  retryIndex: () => Promise<void>;
  hasMore: boolean;
  loaded: boolean;
  loading: boolean;
  error: string | undefined;
  failed: ReturnType<typeof useFeedRows>['failed'];
  load: (extend?: boolean) => Promise<void>;
};

function pageOf(reviewers: ReviewerSummary[], page: number, pageSize: number): ReviewerSummary[] {
  const start = page * pageSize;

  return reviewers.slice(start, start + pageSize);
}

/** Derives reviewers from the live feed when the owned index cannot serve them. */
function useLiveDirectory(
  scope: Scope,
  page: number,
  pageSize: number,
  enabled: boolean
): Omit<ReviewerDirectory, 'retryIndex'> {
  const live = useFeedRows(scope, { minRows: 250, maxSteps: 12 }, { useIndex: false, enabled });
  const derived = useMemo(() => reviewerDirectory(live.rows), [live.rows]);
  const start = page * pageSize;
  const needMore = enabled && live.loaded && !live.loading && start >= derived.length;
  const { hasMore, load } = live;

  useEffect(() => {
    if (!needMore || !hasMore) return;

    void load(true);
  }, [needMore, hasMore, load]);

  return {
    items: pageOf(derived, page, pageSize),
    total: undefined,
    reviews: live.rows.length,
    flagged: derived.filter((profile) => profile.labels.length > 0).length,
    knownReviewers: derived.length,
    sampled: true,
    stale: false,
    staleSeconds: 0,
    hasMore: start + pageSize < derived.length || hasMore,
    loaded: live.loaded,
    loading: live.loading,
    error: live.error,
    failed: live.failed,
    load,
  };
}

/**
 * Reviewer directory: the owned index pages with a real total, and the live
 * feed falls back to deriving reviewers from the loaded window.
 */
export function useReviewers(scope: Scope, page: number, pageSize = 25): ReviewerDirectory {
  const status = useNetworksStatus();
  const index = scopeIndexState(
    scope.chains.map((chain) => chain.chainId),
    status.data
  );
  const query = useQuery({
    queryKey: ['reviewers', 'indexed', scope.key, page, pageSize],
    enabled: status.isFetched && index.available,
    queryFn: () => fetchReviewers(reviewerQuery(scope, page, pageSize)),
  });
  const refetchIndex = async () => {
    await query.refetch();
  };
  const indexError = query.isError
    ? query.error instanceof Error
      ? query.error.message
      : 'the request failed'
    : undefined;
  const needLive =
    status.isFetched &&
    (!index.available || indexError !== undefined || (!query.isFetching && query.data == null));
  const live = useLiveDirectory(scope, page, pageSize, needLive);

  if (index.available && query.data) {
    return {
      items: query.data.items,
      total: query.data.total,
      reviews: query.data.reviews,
      flagged: query.data.flagged,
      sampled: false,
      stale: !index.fresh,
      staleSeconds: index.staleSeconds,
      indexError,
      hasMore: query.data.hasMore,
      loaded: true,
      loading: query.isFetching,
      error: undefined,
      failed: [],
      load: refetchIndex,
      retryIndex: refetchIndex,
    };
  }

  if (index.available && indexError === undefined && (query.isFetching || !status.isFetched)) {
    return {
      items: [],
      total: undefined,
      reviews: 0,
      flagged: 0,
      sampled: false,
      stale: false,
      staleSeconds: 0,
      hasMore: false,
      loaded: false,
      loading: true,
      error: undefined,
      failed: [],
      load: refetchIndex,
      retryIndex: refetchIndex,
    };
  }

  return { ...live, indexError, retryIndex: refetchIndex };
}
