import { useQuery } from '@tanstack/react-query';
import { fetchFeedbacks, type FeedbackListQuery } from '../../../api';
import { scopeIndexState } from '../data/freshness';
import type { FeedbackEvent } from '../data/types';
import { errorMessage } from '../format';
import { useFeedRows } from './useFeedRows';
import type { ChainFailure } from './useChainLoad';
import { useNetworksStatus } from './useNetworksStatus';
import type { Scope } from './useScope';

function clampedPage(page: number): number {
  if (!Number.isFinite(page)) return 0;

  return Math.min(10_000, Math.max(0, Math.trunc(page)));
}

function feedbackQuery(
  scope: Scope,
  { page, pageSize, sort, order }: FeedbackListOptions
): FeedbackListQuery {
  const params: FeedbackListQuery = { page: clampedPage(page), pageSize };

  if (sort) params.sort = sort;

  if (order) params.order = order;

  const first = scope.chains[0];

  if (first) params.env = first.testnet ? 'testnet' : 'mainnet';

  if (!scope.all && first) params.chain = first.chainId;

  return params;
}

type FeedbackListOptions = {
  page: number;
  pageSize: number;
  sort?: FeedbackListQuery['sort'] | undefined;
  order?: FeedbackListQuery['order'] | undefined;
};

type FeedbackList = {
  /** `index` pages on the server; `live` is one sampled window with no pager. */
  source: 'index' | 'live';
  items: FeedbackEvent[];
  /** Full-history totals; present only when the index serves. */
  total?: number | undefined;
  agents?: number | undefined;
  reviewers?: number | undefined;
  /** Oldest block a live scan reached, not a limit on the index. */
  since?: number | undefined;
  hasMore: boolean;
  sampled: boolean;
  stale: boolean;
  staleSeconds: number;
  loaded: boolean;
  loading: boolean;
  error: string | undefined;
  indexError?: string | undefined;
  failed: ChainFailure[];
  olderFailed: boolean;
  load: () => Promise<void>;
};

/**
 * One page of the feedback list. When the owned index can serve, the page comes
 * from the server with full-history totals, so the header needs no whole feed.
 * Anything else falls back to a bounded live window, labelled as a sample.
 */
export function useFeedbacks(scope: Scope, options: FeedbackListOptions): FeedbackList {
  const page = clampedPage(options.page);
  const status = useNetworksStatus();
  const index = scopeIndexState(
    scope.chains.map((chain) => chain.chainId),
    status.data
  );
  const query = useQuery({
    queryKey: ['feedbacks', 'page', scope.key, page, options.pageSize, options.sort, options.order],
    enabled: status.isFetched && index.available,
    queryFn: () => fetchFeedbacks(feedbackQuery(scope, { ...options, page })),
  });
  const retryIndex = async () => {
    await query.refetch();
  };
  const indexError = query.isError ? errorMessage(query.error) : undefined;
  // A failed first page falls back to the live sample, as before. A failed later
  // page keeps the paged view and offers a retry, so the window cannot silently
  // replace the page the reader asked for.
  const needLive =
    status.isFetched && (!index.available || (page === 0 && indexError !== undefined));
  const live = useFeedRows(
    scope,
    { minRows: 100, maxSteps: 6 },
    { useIndex: false, enabled: needLive }
  );

  if (index.available && query.data) {
    const data = query.data;

    return {
      source: 'index',
      items: data.items,
      total: data.total,
      agents: data.agents,
      reviewers: data.reviewers,
      hasMore: data.hasMore,
      sampled: false,
      stale: !index.fresh,
      staleSeconds: index.staleSeconds,
      loaded: true,
      loading: query.isFetching,
      error: undefined,
      indexError,
      failed: [],
      olderFailed: false,
      load: retryIndex,
    };
  }

  if (index.available && !needLive) {
    if (indexError !== undefined) {
      return {
        source: 'index',
        items: [],
        hasMore: false,
        sampled: false,
        stale: !index.fresh,
        staleSeconds: index.staleSeconds,
        loaded: false,
        loading: false,
        error: `Could not load this page of feedback: ${indexError}`,
        indexError,
        failed: [],
        olderFailed: false,
        load: retryIndex,
      };
    }

    return {
      source: 'index',
      items: [],
      hasMore: false,
      sampled: false,
      stale: false,
      staleSeconds: 0,
      loaded: false,
      loading: true,
      error: undefined,
      indexError,
      failed: [],
      olderFailed: false,
      load: retryIndex,
    };
  }

  return {
    source: 'live',
    items: live.rows,
    hasMore: false,
    sampled: live.sampled,
    stale: live.stale,
    staleSeconds: live.staleSeconds,
    since: live.since,
    loaded: live.loaded,
    loading: live.loading,
    error: live.error,
    indexError,
    failed: live.failed,
    olderFailed: live.olderFailed,
    load: async () => {
      await live.load();
    },
  };
}
