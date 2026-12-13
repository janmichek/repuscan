import { Gauge, MessageSquare, Users } from 'lucide-react';
import type { ChainInfo, FeedWindow, ReviewerProfile } from '../../../shared/lib/explorer';
import { TabBar, type Tab } from '../../../shared/ui';
import { ReviewerAgentsTable } from './ReviewerAgentsTable';
import { ReviewerFeedbackTable } from './ReviewerFeedbackTable';
import { ReviewerOverview } from './ReviewerOverview';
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

export function ReviewerTabs({
  chain,
  profile,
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
          feed={feed}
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
      label: 'Agents rated',
      icon: Users,
      count: profile.perAgent.length,
      panel: <ReviewerAgentsTable agents={profile.perAgent} slug={chain.slug} />,
    },
    {
      id: 'feedback',
      label: 'Latest feedback',
      icon: MessageSquare,
      count: feed.items.length,
      panel: <ReviewerFeedbackTable items={feed.items} chain={chain} />,
    },
  ];

  return <TabBar tabs={tabs} label="Reviewer views" />;
}
