import { useEffect, useState } from 'react';
import type { Address } from 'viem';
import type { ReviewerActivity } from '../../../shared/api';
import type { ChainInfo, FeedWindow, ReviewerProfile } from '../../../shared/lib/explorer';
import { BrandLoader, ErrorState } from '../../../shared/ui';
import { ReviewerTabs } from './ReviewerTabs';
import type { ReviewerWallet } from './useReviewerWallet';

type Props = {
  chain: ChainInfo;
  address: Address;
  profile: ReviewerProfile | undefined;
  activity: ReviewerActivity[];
  feed?: FeedWindow | undefined;
  feedError: string | undefined;
  loadingFeed: boolean;
  olderFailed: boolean;
  wallet: ReviewerWallet | null | undefined;
  walletLoading: boolean;
  onRetry: () => void;
};

export function ReviewerContent({
  chain,
  address,
  profile,
  activity,
  feed,
  feedError,
  loadingFeed,
  olderFailed,
  wallet,
  walletLoading,
  onRetry,
}: Props) {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (profile) return undefined;

    const timer = window.setTimeout(() => setSlow(true), 8000);

    return () => window.clearTimeout(timer);
  }, [profile]);

  if (feedError) {
    return (
      <ErrorState
        message={`Could not load its feedback: ${feedError}`}
        onRetry={onRetry}
        titleLevel={2}
      />
    );
  }

  if (!profile) {
    return (
      <>
        <BrandLoader label="Loading its feedback" />
        {slow ? (
          <p className="muted note">
            This is taking longer than usual.{' '}
            <button type="button" onClick={onRetry}>
              Retry
            </button>
          </p>
        ) : null}
      </>
    );
  }

  return (
    <ReviewerTabs
      chain={chain}
      address={address}
      profile={profile}
      activity={activity}
      feed={feed}
      wallet={wallet}
      walletLoading={walletLoading}
      loadingFeed={loadingFeed}
      olderFailed={olderFailed}
      onRetry={onRetry}
    />
  );
}
