import type { Network } from '@shared/schemas';
import { INDEX_FRESH_SECONDS, INDEX_MAX_LAG_BLOCKS } from '@shared/indexPolicy';

export { INDEX_FRESH_SECONDS, INDEX_MAX_LAG_BLOCKS };

/** True when this chain's Supabase rows are synced and recent enough to show. */
export function isChainIndexedFresh(
  network: Network | undefined,
  nowSeconds = Date.now() / 1000
): boolean {
  if (!network?.indexed || network.syncStatus !== 'ok' || network.lastIndexedBlock === null) {
    return false;
  }

  if (network.syncedAt === null || nowSeconds - network.syncedAt > INDEX_FRESH_SECONDS)
    return false;

  return network.lagBlocks === null || network.lagBlocks <= INDEX_MAX_LAG_BLOCKS;
}

type ScopeIndexState = {
  /** At least one chain in scope has indexed rows the API can page. */
  available: boolean;
  /** Every available chain is fresh enough for score-bearing views. */
  fresh: boolean;
  /** Seconds since the least recently synced available chain; 0 when none. */
  staleSeconds: number;
};

/**
 * Whether a list page can read the owned index for this scope. The index can
 * still serve a browse page when a chain is stale: the page labels the age
 * instead of silently swapping in a bounded live window.
 */
export function scopeIndexState(
  chainIds: number[],
  networks: Network[] | undefined,
  nowSeconds = Date.now() / 1000
): ScopeIndexState {
  const available = chainIds.flatMap((chainId) => {
    const network = networks?.find((item) => item.chainId === chainId);

    return network && network.lastIndexedBlock !== null ? [network] : [];
  });

  if (available.length === 0) return { available: false, fresh: false, staleSeconds: 0 };

  const syncedAt = available.flatMap((network) =>
    network.syncedAt === null ? [] : [network.syncedAt]
  );
  const oldest = syncedAt.length ? Math.min(...syncedAt) : nowSeconds;

  return {
    available: true,
    fresh: available.every((network) => isChainIndexedFresh(network, nowSeconds)),
    staleSeconds: Math.max(0, Math.floor(nowSeconds - oldest)),
  };
}
