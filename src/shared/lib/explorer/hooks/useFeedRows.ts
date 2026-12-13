import { useInfiniteQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useRef } from 'react';
import { fetchFeedbacks, type FeedbackListQuery } from '../../../api';
import { sourceFor } from '../data';
import { loadFeedWindow, type FeedWindow } from '../data/feed';
import { scopeIndexState } from '../data/freshness';
import type { FeedbackEvent, FeedbackQuery } from '../data/types';
import { useChainLoad } from './useChainLoad';
import { useNetworksStatus } from './useNetworksStatus';
import type { Scope } from './useScope';

const INDEX_PAGE_SIZE = 100;

type WindowOptions = {
  useIndex?: boolean;
  enabled?: boolean;
  /** Extra filters for a live source, such as one reviewer. */
  query?: Omit<FeedbackQuery, 'cursor'>;
  /** Extra filters for the index API, such as one reviewer. */
  indexQuery?: Omit<FeedbackListQuery, 'cursor'>;
  /** Keep reading older pages until the source runs out, instead of paging by hand. */
  exhaust?: boolean;
};

function feedbackQuery(
  scope: Scope,
  extra: Omit<FeedbackListQuery, 'cursor'>,
  page: number
): FeedbackListQuery {
  const params: FeedbackListQuery = { pageSize: INDEX_PAGE_SIZE, page, ...extra };
  const first = scope.chains[0];

  if (first) params.env = first.testnet ? 'testnet' : 'mainnet';

  if (!scope.all && first) params.chain = first.chainId;

  return params;
}

/** Stable cache identity for a live filter; `{}` and `{client}` must differ. */
function queryIdentity(query: Omit<FeedbackQuery, 'cursor'>): string {
  return Object.entries(query)
    .filter(([, value]) => value !== undefined)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(
      ([key, value]) => `${key}=${typeof value === 'string' ? value.toLowerCase() : String(value)}`
    )
    .join('&');
}

/** A page-sized live window in the shared feed-window shape. */
export function feedWindowOf(window: {
  rows: FeedbackEvent[];
  hasMore: boolean;
  since?: number | undefined;
  loaded: boolean;
}): FeedWindow | undefined {
  if (!window.loaded) return undefined;

  const feed: FeedWindow = { items: window.rows };

  if (window.hasMore) feed.cursor = 'more';

  if (window.since !== undefined) feed.since = window.since;

  return feed;
}

/**
 * Newest feedback in the scope. The owned index is paged when it can serve,
 * even if it is stale (the page labels the age); anything else falls back to
 * the subgraph or RPC. `load(true)` extends with the next page or window.
 */
export function useFeedRows(
  scope: Scope,
  window: { minRows: number; maxSteps?: number },
  {
    useIndex = true,
    enabled = true,
    query = {},
    indexQuery = {},
    exhaust = false,
  }: WindowOptions = {}
) {
  const status = useNetworksStatus();
  const index = useIndex
    ? scopeIndexState(
        scope.chains.map((chain) => chain.chainId),
        status.data
      )
    : { available: false, fresh: false, staleSeconds: 0 };
  const canReadIndex = useIndex && index.available;
  const indexed = useInfiniteQuery({
    queryKey: ['feedbacks', 'indexed', scope.key, indexQuery],
    enabled: enabled && status.isFetched && canReadIndex,
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      try {
        return await fetchFeedbacks(feedbackQuery(scope, indexQuery, pageParam));
      } catch (error) {
        // A failed first page falls back to the live source. A later page must
        // stay an error so paging is not mistaken for the end of the index.
        if (pageParam === 0) return null;

        throw error;
      }
    },
    getNextPageParam: (lastPage, allPages) => (lastPage?.hasMore ? allPages.length : undefined),
  });
  const indexServed = indexed.data?.pages[0] != null;
  const indexOlderFailed = indexed.isFetchNextPageError;
  const indexWalking = useRef(false);
  const liveEnabled =
    enabled && status.isFetched && (useIndex ? !indexed.isFetching && !indexServed : true);
  const filterKey = useMemo(() => queryIdentity(query), [query]);
  const chainLoad = useChainLoad<FeedWindow>(
    scope,
    async (chain, previous) => {
      const { source } = await sourceFor(chain);

      const options: { minRows: number; maxSteps?: number; from?: FeedWindow } = {
        minRows: window.minRows,
      };

      if (window.maxSteps !== undefined) options.maxSteps = window.maxSteps;

      if (previous) options.from = previous;

      return loadFeedWindow(source, query, options);
    },
    liveEnabled,
    'feed',
    filterKey
  );

  const rows = useMemo<FeedbackEvent[]>(
    () =>
      Object.entries(chainLoad.values).flatMap(([id, feed]) =>
        feed.items.map((row) => ({ ...row, chainId: row.chainId ?? Number(id) }))
      ),
    [chainLoad.values]
  );

  const hasMore = useMemo(
    () => Object.values(chainLoad.values).some((feed) => feed.cursor),
    [chainLoad.values]
  );

  // `exhaust` pages (the feedback list, the network view) describe the whole
  // history, so older index pages are read in the background too. A failed page
  // stops the walk until the reader asks for a retry.
  useEffect(() => {
    if (!exhaust || !indexServed || !indexed.hasNextPage) return;
    if (indexed.isFetching || indexOlderFailed || indexWalking.current) return;
    indexWalking.current = true;
    void indexed
      .fetchNextPage()
      .catch(() => undefined)
      .finally(() => {
        indexWalking.current = false;
      });
  }, [
    exhaust,
    indexServed,
    indexed.hasNextPage,
    indexed.isFetching,
    indexOlderFailed,
    indexed.fetchNextPage,
  ]);

  // `exhaust` profiles (one reviewer) describe the whole history, so older live
  // pages are read in the background. A failed step stops the walk: otherwise
  // the same cursor would be retried in a tight loop.
  useEffect(() => {
    if (!exhaust || !chainLoad.loaded || chainLoad.loading || !hasMore) return;
    if (chainLoad.failed.length > 0) return;
    void chainLoad.load(true);
  }, [
    exhaust,
    chainLoad.loaded,
    chainLoad.loading,
    chainLoad.failed.length,
    hasMore,
    chainLoad.load,
  ]);

  const known = scope.all ? undefined : scope.chains[0];
  const since = known ? chainLoad.values[known.chainId]?.since : undefined;
  if (indexServed) {
    return {
      ...chainLoad,
      rows: indexed.data?.pages.flatMap((page) => page?.items ?? []) ?? [],
      hasMore: indexed.hasNextPage,
      since: undefined,
      stale: !index.fresh,
      staleSeconds: index.staleSeconds,
      sampled: false,
      loaded: true,
      loading: indexed.isFetching,
      error: undefined,
      failed: [],
      olderFailed: indexOlderFailed,
      indexed: true,
      load: async (extend = false) => {
        try {
          if (extend && indexed.hasNextPage) await indexed.fetchNextPage();
          else await indexed.refetch();
        } catch {
          // The query keeps the failed page out of the data, so hasNextPage
          // stays true and the same control retries.
        }
      },
    };
  }

  if (canReadIndex && (indexed.isFetching || !status.isFetched)) {
    return {
      ...chainLoad,
      rows: [],
      hasMore: false,
      since: undefined,
      stale: false,
      staleSeconds: 0,
      sampled: false,
      loaded: false,
      loading: true,
      error: undefined,
      failed: [],
      olderFailed: false,
      indexed: false,
      load: async () => {
        await indexed.refetch();
      },
    };
  }

  return {
    ...chainLoad,
    rows,
    hasMore,
    since,
    stale: false,
    staleSeconds: 0,
    sampled: useIndex,
    olderFailed: chainLoad.loaded && chainLoad.failed.length > 0,
    indexed: false,
  };
}
