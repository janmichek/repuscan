import { useMemo } from 'react';
import type { Address } from 'viem';
import { feedWindowOf, useFeedRows, type ChainInfo } from '../../../shared/lib/explorer';

/**
 * A reviewer's feedback is a live window filtered to one wallet. The page reads
 * the whole history (`exhaust`) so its tiles and labels describe every review,
 * not the newest page.
 */
export function useReviewerFeed(chain: ChainInfo | undefined, address: Address | undefined) {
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
    { useIndex: false, enabled: Boolean(chain && address), query, exhaust: true }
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
