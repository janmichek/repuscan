import type { ChainInfo, ReviewerProfile } from '../../../shared/lib/explorer';
import type { ReviewerActivity } from '../../../shared/api';
import { ActivityGrid, StatTiles } from '../../../shared/ui';
import { ReviewerCharts } from './ReviewerCharts';
import { ReviewerFundingNote } from './ReviewerFundingNote';
import { ReviewerHabitSignals } from './ReviewerHabitSignals';
import { reviewerTiles } from './reviewerTiles';
import type { ReviewerWallet } from './useReviewerWallet';

type Props = {
  chain: ChainInfo;
  profile: ReviewerProfile;
  activity: ReviewerActivity[];
  wallet: ReviewerWallet | null | undefined;
  walletLoading: boolean;
  loadingFeed: boolean;
  olderFailed: boolean;
  onRetry: () => void;
};

export function ReviewerOverview({
  chain,
  profile,
  activity,
  wallet,
  walletLoading,
  loadingFeed,
  olderFailed,
  onRetry,
}: Props) {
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

      <ActivityGrid label="Activity" daily={activity} lastAt={profile.last} />
      <ReviewerCharts ratingValues={profile.ratingValues} activity={activity} />
    </div>
  );
}
