import { useInfiniteQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { fetchFeedbacks, type FeedbackListQuery } from '../../../api';
import { sourceFor } from '../data';
import { loadFeedWindow, type FeedWindow } from '../data/feed';
import { isChainIndexedFresh, scopeIndexState } from '../data/freshness';
import type { FeedbackEvent } from '../data/types';
import type { Network } from '@shared/schemas';
import { useChainLoad } from './useChainLoad';
import { useNetworksStatus } from './useNetworksStatus';
import type { Scope } from './useScope';

const INDEX_PAGE_SIZE = 100;

function feedbackQuery(scope: Scope, page: number): FeedbackListQuery {
  const params: FeedbackListQuery = { pageSize: INDEX_PAGE_SIZE, page };
  const first = scope.chains[0];

  if (first) params.env = first.testnet ? 'testnet' : 'mainnet';

  if (!scope.all && first) params.chain = first.chainId;

  return params;
}

function scopeIsFresh(scope: Scope, networks: Network[] | undefined): boolean {
  if (!networks || scope.chains.length === 0) return false;

  const count = scope.chains.filter((chain) =>
    isChainIndexedFresh(networks.find((network) => network.chainId === chain.chainId))
  ).length;

  return scope.all ? count > 0 : count === scope.chains.length;
}

/**
 * Newest feedback in the scope. The owned index is paged when it can serve,
 * even if it is stale (the page labels the age); anything else falls back to
 * the subgraph or RPC. `load(true)` extends with the next page or window.
 */
export function useFeedRows(
  scope: Scope,
  window: { minRows: number; maxSteps?: number },
  { useIndex = true, enabled = true }: { useIndex?: boolean; enabled?: boolean } = {}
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
    queryKey: ['feedbacks', 'indexed', scope.key],
    enabled: enabled && status.isFetched && canReadIndex,
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      try {
        return await fetchFeedbacks(feedbackQuery(scope, pageParam));
      } catch {
        return null;
      }
    },
    getNextPageParam: (lastPage, allPages) => (lastPage?.hasMore ? allPages.length : undefined),
  });
  const indexServed = indexed.data?.pages[0] != null;
  const liveEnabled =
    enabled && status.isFetched && (useIndex ? !indexed.isFetching && !indexServed : true);
  const chainLoad = useChainLoad<FeedWindow>(
    scope,
    async (chain, previous) => {
      const { source } = await sourceFor(chain);

      const options: { minRows: number; maxSteps?: number; from?: FeedWindow } = {
        minRows: window.minRows,
      };

      if (window.maxSteps !== undefined) options.maxSteps = window.maxSteps;

      if (previous) options.from = previous;

      return loadFeedWindow(source, {}, options);
    },
    liveEnabled,
    'feed'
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
      load: async (extend = false) => {
        if (extend && indexed.hasNextPage) await indexed.fetchNextPage();
        else await indexed.refetch();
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
      load: async () => {
        await indexed.refetch();
      },
    };
  }

  return { ...chainLoad, rows, hasMore, since, stale: false, staleSeconds: 0, sampled: useIndex };
}
