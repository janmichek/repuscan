import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { Address } from 'viem';
import { fetchReviewerProfile, type ReviewerActivity } from '../../../shared/api';
import {
  activityOfRows,
  buildReviewerProfile,
  scopeIndexState,
  useNetworksStatus,
  type ChainInfo,
} from '../../../shared/lib/explorer';
import { useReviewerFeed } from './useReviewerFeed';

/** Indexed profile first so tiles are final on first paint; live read as fallback. */
export function useReviewerData(chain: ChainInfo | undefined, address: Address | undefined) {
  const status = useNetworksStatus();
  const index = scopeIndexState(chain ? [chain.chainId] : [], status.data);

  const query = useQuery({
    queryKey: ['reviewers', 'profile', chain?.chainId, address],
    enabled: Boolean(chain && address && status.isFetched && index.available),
    queryFn: async () => {
      if (!chain || !address) throw new Error('Reviewer is not ready');

      return fetchReviewerProfile(address, { chain: chain.chainId });
    },
  });

  const useLive = status.isFetched && (!index.available || query.isError);
  const live = useReviewerFeed(chain, address, useLive);

  const liveProfile = useMemo(
    () => (address && live.feed ? buildReviewerProfile(address, live.feed.items) : undefined),
    [address, live.feed]
  );

  const liveActivity: ReviewerActivity[] = useMemo(
    () => activityOfRows(live.feed?.items ?? []),
    [live.feed]
  );

  if (query.data) {
    return {
      profile: query.data.profile,
      activity: query.data.activity,
      feed: undefined,
      feedError: undefined,
      loadingFeed: false,
      olderFailed: false,
      retry: () => {
        void query.refetch();
      },
    };
  }

  return {
    profile: liveProfile,
    activity: liveActivity,
    feed: live.feed,
    feedError: live.feedError,
    loadingFeed: live.loadingFeed,
    olderFailed: live.olderFailed,
    retry: () => {
      void live.loadFeed();
    },
  };
}
