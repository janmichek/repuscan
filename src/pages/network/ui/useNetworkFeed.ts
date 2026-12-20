import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { fetchNetworkHealth } from '../../../shared/api';
import {
  computeNetworkStats,
  errorMessage,
  scopeIndexState,
  useFeedRows,
  useNetworksStatus,
  volumeBuckets,
  type ChainInfo,
  type NetworkStats,
  type VolumeBucket,
} from '../../../shared/lib/explorer';
import type { Scope } from '../../../shared/lib/explorer';

type LiveHealth = {
  stats: NetworkStats | undefined;
  volume: VolumeBucket[];
  error: string | undefined;
  loading: boolean;
  olderFailed: boolean;
  load: () => Promise<void>;
};

/** The unindexed fallback: one live walk, analysed in the browser. */
function useLiveHealth(scope: Scope, enabled: boolean): LiveHealth {
  const live = useFeedRows(scope, { minRows: 250, maxSteps: 12 }, { exhaust: true, enabled });

  const stats = useMemo(
    () => (live.rows.length ? computeNetworkStats(live.rows) : undefined),
    [live.rows]
  );

  const volume = useMemo(() => volumeBuckets(live.rows), [live.rows]);

  const walking = live.loaded && live.hasMore && !live.olderFailed && !live.error;

  return {
    stats,
    volume,
    error: live.error,
    loading: live.loading || walking,
    olderFailed: live.olderFailed,
    load: async () => {
      await live.load();
    },
  };
}

/** A deploy that predates the health endpoint answers 404; fall back to the live walk. */
function healthEndpointMissing(error: Error | null): boolean {
  return error?.message.includes('404') === true;
}

/**
 * One chain's feedback health. The owned index analyses the whole history once
 * and serves the totals, so the page needs one request instead of every page;
 * a chain without an index still reads live and computes in the browser.
 */
export function useNetworkFeed(chain: ChainInfo) {
  const scope = useMemo(
    () => ({ all: false, chains: [chain], key: String(chain.chainId) }),
    [chain]
  );

  const status = useNetworksStatus();
  const index = scopeIndexState([chain.chainId], status.data);

  const health = useQuery({
    queryKey: ['network', 'health', chain.chainId],
    enabled: status.isFetched && index.available,
    queryFn: () => fetchNetworkHealth(chain.chainId),
    staleTime: 60_000,
  });

  const missing = healthEndpointMissing(health.error);
  const live = useLiveHealth(scope, status.isFetched && (!index.available || missing));

  if (!index.available || missing) {
    return { chain, ...live, indexed: false };
  }

  return {
    chain,
    stats: health.data,
    volume: health.data?.volume ?? [],
    indexed: true,
    error: health.isError ? errorMessage(health.error) : undefined,
    loading: health.isFetching && !health.data,
    olderFailed: false,
    load: async () => {
      await health.refetch();
    },
  };
}
