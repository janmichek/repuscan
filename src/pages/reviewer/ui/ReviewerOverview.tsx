import type { ChainInfo, FeedWindow, ReviewerProfile } from '../../../shared/lib/explorer';
import { ActivityGrid, StatTiles } from '../../../shared/ui';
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
  const datedTimes = feed.items.flatMap((row) =>
    row.createdAt === undefined ? [] : [row.createdAt]
  );

  return (
    <div className="tab-sheet reviewer-overview">
      <StatTiles tiles={reviewerTiles(profile, wallet, walletLoading)} />

      <ReviewerHabitSignals
        labels={profile.labels}
        footer={
          <>
            <ReviewerFundingNote chain={chain} wallet={wallet} loading={walletLoading} />
            {loadingFeed || olderFailed ? (
              <p className="muted note">
                {loadingFeed ? 'Reading older feedback…' : null}
                {loadingFeed && olderFailed ? ' ' : null}
                {olderFailed ? (
                  <>
                    Could not read older feedback.{' '}
                    <button type="button" onClick={onRetry}>
                      Retry
                    </button>
                  </>
                ) : null}
              </p>
            ) : null}
          </>
        }
      />

      <ActivityGrid label="Activity" times={datedTimes} />
      <ReviewerCharts ratingValues={profile.ratingValues} items={feed.items} />
    </div>
  );
}
