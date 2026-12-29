import { useMemo } from 'react';
import type { Address } from 'viem';
import { feedWindowOf, useFeedRows, type ChainInfo } from '../../../shared/lib/explorer';

/**
 * Reviewer feedback read live (unindexed chains): one filtered window that
 * pages older history until the source runs out.
 */
export function useReviewerFeed(
  chain: ChainInfo | undefined,
  address: Address | undefined,
  enabled = true
) {
  const scope = useMemo(
    () => ({
      all: false,
      chains: chain ? [chain] : [],
      key: chain ? String(chain.chainId) : 'none',
    }),
    [chain]
  );

  const query = useMemo(() => (address ? { client: address } : {}), [address]);

  const window = useFeedRows(
    scope,
    { minRows: 100 },
    { useIndex: false, enabled: Boolean(chain && address) && enabled, query, exhaust: true }
  );

  const feed = feedWindowOf(window);

  return {
    feed,
    feedError: window.error,
    loadingFeed: window.loading,
    olderFailed: window.olderFailed,
    loadFeed: window.load,
  };
}
