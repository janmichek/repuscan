import { useMemo } from 'react';
import {
  computeNetworkStats,
  feedWindowOf,
  useFeedRows,
  type ChainInfo,
} from '../../../shared/lib/explorer';

/**
 * One chain's newest feedback: the index when fresh, the live source otherwise.
 * The network view is the shared feed window with its index page extension.
 */
export function useNetworkFeed(chain: ChainInfo) {
  const scope = useMemo(
    () => ({ all: false, chains: [chain], key: String(chain.chainId) }),
    [chain]
  );

  const window = useFeedRows(scope, { minRows: 250, maxSteps: 12 });

  const stats = useMemo(
    () => (window.rows.length ? computeNetworkStats(window.rows) : undefined),
    [window.rows]
  );

  const feed = feedWindowOf(window);

  return {
    chain,
    feed,
    stats,
    error: window.error,
    loading: window.loading,
    load: window.load,
    indexed: window.indexed,
  };
}
