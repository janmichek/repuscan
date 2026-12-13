import { useParams } from '@tanstack/react-router';
import { useMemo } from 'react';
import { useFeedbacks } from '../../../shared/lib/explorer';
import { DEFAULT_CHAIN, findChainBySlug } from '../../../shared/lib/explorer';
import { NetworkBody } from './NetworkBody';
import { NetworkHead } from './NetworkHead';
import { useNetworkFeed } from './useNetworkFeed';

const LATEST_LIMIT = 100;

export function NetworkPage() {
  const { slug } = useParams({ from: '/network/$slug' });
  const selected = findChainBySlug(slug);
  const chain = selected ?? DEFAULT_CHAIN;
  const feed = useNetworkFeed(chain);

  const scope = useMemo(
    () => ({ all: false, chains: [chain], key: String(chain.chainId) }),
    [chain]
  );

  const latest = useFeedbacks(scope, { page: 0, pageSize: LATEST_LIMIT });

  if (!selected) return null;

  return (
    <>
      <NetworkHead chain={feed.chain} />
      <NetworkBody
        chain={feed.chain}
        error={feed.error}
        stats={feed.stats}
        volume={feed.volume}
        loading={feed.loading}
        olderFailed={feed.olderFailed}
        indexed={feed.indexed}
        load={feed.load}
        latest={{
          items: latest.items,
          total: latest.total,
          loading: latest.loading,
          indexed: latest.source === 'index',
          error: latest.error,
        }}
      />
    </>
  );
}
