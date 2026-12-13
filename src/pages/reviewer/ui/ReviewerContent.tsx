import { useEffect, useState } from 'react';
import type { ChainInfo, FeedWindow, ReviewerProfile } from '../../../shared/lib/explorer';
import { BrandLoader } from '../../../shared/ui';
import { ReviewerTabs } from './ReviewerTabs';
import type { ReviewerWallet } from './useReviewerWallet';

type Props = {
  chain: ChainInfo;
  profile: ReviewerProfile | undefined;
  feed: FeedWindow | undefined;
  feedError: string | undefined;
  loadingFeed: boolean;
  olderFailed: boolean;
  wallet: ReviewerWallet | null | undefined;
  walletLoading: boolean;
  onRetry: () => void;
};

export function ReviewerContent({
  chain,
  profile,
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
    if (profile && feed) return undefined;

    const timer = window.setTimeout(() => setSlow(true), 8000);

    return () => window.clearTimeout(timer);
  }, [profile, feed]);

  if (feedError) {
    return (
      <p className="notice">
        Could not load its feedback: {feedError}{' '}
        <button type="button" onClick={onRetry}>
          Retry
        </button>
      </p>
    );
  }

  if (!profile || !feed) {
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
      profile={profile}
      feed={feed}
      wallet={wallet}
      walletLoading={walletLoading}
      loadingFeed={loadingFeed}
      olderFailed={olderFailed}
      onRetry={onRetry}
    />
  );
}
