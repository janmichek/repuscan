import { Gauge, MessageSquare, Users } from 'lucide-react';
import type { Address } from 'viem';
import type { ReviewerActivity } from '../../../shared/api';
import type { ChainInfo, FeedWindow, ReviewerProfile } from '../../../shared/lib/explorer';
import { TabBar, type Tab } from '../../../shared/ui';
import { ReviewerAgentsTable } from './ReviewerAgentsTable';
import { ReviewerFeedbackPanel } from './ReviewerFeedbackPanel';
import { ReviewerFeedbackTable } from './ReviewerFeedbackTable';
import { ReviewerOverview } from './ReviewerOverview';
import type { ReviewerWallet } from './useReviewerWallet';

type Props = {
  chain: ChainInfo;
  address: Address;
  profile: ReviewerProfile;
  activity: ReviewerActivity[];
  feed?: FeedWindow | undefined;
  wallet: ReviewerWallet | null | undefined;
  walletLoading: boolean;
  loadingFeed: boolean;
  olderFailed: boolean;
  onRetry: () => void;
};

export function ReviewerTabs({
  chain,
  address,
  profile,
  activity,
  feed,
  wallet,
  walletLoading,
  loadingFeed,
  olderFailed,
  onRetry,
}: Props) {
  const tabs: Tab[] = [
    {
      id: 'overview',
      label: 'Overview',
      icon: Gauge,
      panel: (
        <ReviewerOverview
          chain={chain}
          profile={profile}
          activity={activity}
          wallet={wallet}
          walletLoading={walletLoading}
          loadingFeed={loadingFeed}
          olderFailed={olderFailed}
          onRetry={onRetry}
        />
      ),
    },
    {
      id: 'agents',
      label: 'Rated agents',
      icon: Users,
      count: profile.perAgent.length,
      panel: <ReviewerAgentsTable agents={profile.perAgent} slug={chain.slug} />,
    },
    {
      id: 'feedback',
      label: 'Feedbacks',
      icon: MessageSquare,
      count: profile.rows,
      panel: feed ? (
        <ReviewerFeedbackTable items={feed.items} chain={chain} />
      ) : (
        <ReviewerFeedbackPanel chain={chain} address={address} total={profile.rows} />
      ),
    },
  ];

  return <TabBar tabs={tabs} label="Reviewer views" />;
}
