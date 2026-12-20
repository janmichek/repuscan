import {
  formatDate,
  type ChainInfo,
  type FeedWindow,
  type ReviewerProfile,
} from '../../../shared/lib/explorer';
import { StatTiles } from '../../../shared/ui';
import { ReviewerCharts } from './ReviewerCharts';
import { ReviewerFundingNote } from './ReviewerFundingNote';
import { ReviewerHabitSignals } from './ReviewerHabitSignals';
import { reviewerTiles } from './reviewerTiles';
import type { ReviewerWallet } from './useReviewerWallet';

type Props = {
  chain: ChainInfo;
  profile: ReviewerProfile;
  feed: FeedWindow;
  wallet: ReviewerWallet | null | undefined;
  walletLoading: boolean;
  loadingFeed: boolean;
  olderFailed: boolean;
  onRetry: () => void;
};

export function ReviewerOverview({
  chain,
  profile,
  feed,
  wallet,
  walletLoading,
  loadingFeed,
  olderFailed,
  onRetry,
}: Props) {
  // The date only marks where a still-growing window starts; once the walk is
  // done it is just the registry's first block, not a cutoff on the data.
  const windowed = feed.cursor !== undefined || loadingFeed || olderFailed;

  return (
    <div className="tab-sheet reviewer-overview">
      <StatTiles tiles={reviewerTiles(profile, wallet, walletLoading)} />

      <ReviewerHabitSignals
        labels={profile.labels}
        footer={
          <>
            <ReviewerFundingNote chain={chain} wallet={wallet} loading={walletLoading} />
            <p className="muted note">
              Based on {profile.rows} rows
              {feed.since && windowed ? ` since ${formatDate(feed.since)}` : ''}.{' '}
              {loadingFeed ? 'Reading older feedback…' : null}
              {olderFailed ? (
                <>
                  Could not read older feedback.{' '}
                  <button type="button" onClick={onRetry}>
                    Retry
                  </button>
                </>
              ) : null}
            </p>
          </>
        }
      />

      <ReviewerCharts ratingValues={profile.ratingValues} items={feed.items} />
    </div>
  );
}
