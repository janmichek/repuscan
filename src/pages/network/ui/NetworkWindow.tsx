import { formatDate } from '../../../shared/lib/explorer';
import type { FeedWindow } from '../../../shared/lib/explorer';
import type { NetworkStats } from '../../../shared/lib/explorer';
import { StatTiles, TabBar, type Tab } from '../../../shared/ui';
import { NetworkAgents } from './NetworkAgents';
import { NetworkCharts } from './NetworkCharts';
import { NetworkLatest } from './NetworkLatest';
import { NetworkLookalikes } from './NetworkLookalikes';
import { NetworkSuspects } from './NetworkSuspects';
import { networkWindowTiles } from './networkWindowTiles';
import type { ChainInfo } from '../../../shared/lib/explorer';

type Props = {
  chain: ChainInfo;
  feed: FeedWindow;
  stats: NetworkStats;
  loading: boolean;
  load: (extend?: boolean) => Promise<void>;
};

export function NetworkWindow({ chain, feed, stats, loading, load }: Props) {
  const suspectsTab: Tab = {
    id: 'suspects',
    label: 'Suspect reviewers',
    count: stats.suspects.length,
    panel: <NetworkSuspects rows={stats.suspects} chain={chain} />,
  };

  if (stats.suspects.length) suspectsTab.tone = 'warn';

  const tabs: Tab[] = [
    suspectsTab,
    {
      id: 'lookalikes',
      label: 'Lookalike agents',
      count: stats.lookalikes.length,
      panel: <NetworkLookalikes groups={stats.lookalikes} chain={chain} />,
    },
    {
      id: 'agents',
      label: 'Busiest agents',
      count: stats.topAgents.length,
      panel: <NetworkAgents rows={stats.topAgents} chain={chain} />,
    },
    {
      id: 'latest',
      label: 'Latest Feedback',
      panel: <NetworkLatest rows={feed.items} chain={chain} />,
    },
  ];

  return (
    <>
      <StatTiles tiles={networkWindowTiles(stats)} />
      <p className="muted note">
        Window: {stats.rows} newest rows{feed.since ? ` since ${formatDate(feed.since)}` : ''}.{' '}
        {feed.cursor ? (
          <button type="button" disabled={loading} onClick={() => void load(true)}>
            {loading ? 'Loading…' : 'Load older feedback'}
          </button>
        ) : (
          <span>That is everything the source holds.</span>
        )}
      </p>
      <NetworkCharts items={feed.items} stats={stats} />
      <TabBar tabs={tabs} label="Network views" />
    </>
  );
}
