import type { ChainInfo } from '../../../shared/lib/explorer';
import type { NetworkStats, VolumeBucket } from '../../../shared/lib/explorer';
import { ActivityGrid, StatTiles, TabBar, type Tab } from '../../../shared/ui';
import { NetworkAgents } from './NetworkAgents';
import { NetworkCharts } from './NetworkCharts';
import { NetworkLatest } from './NetworkLatest';
import { NetworkLoadNote } from './NetworkLoadNote';
import { NetworkLookalikes } from './NetworkLookalikes';
import { NetworkSuspects } from './NetworkSuspects';
import { networkTiles } from './networkTiles';
import type { NetworkLatest as Latest } from './NetworkBody';

const LATEST_LIMIT = 100;

type Props = {
  chain: ChainInfo;
  stats: NetworkStats;
  volume: VolumeBucket[];
  loading: boolean;
  olderFailed: boolean;
  load: () => Promise<void>;
  latest: Latest;
};

export function NetworkWindow({ chain, stats, volume, loading, olderFailed, load, latest }: Props) {
  const suspectsTab: Tab = {
    id: 'suspects',
    label: 'Suspect reviewers',
    count: stats.suspects.length,
    panel: <NetworkSuspects rows={stats.suspects} chain={chain} />,
  };

  if (stats.suspects.length) suspectsTab.tone = 'warn';

  const latestRows = latest.items.slice(0, LATEST_LIMIT);

  const latestTruncated =
    latest.total === undefined
      ? latest.items.length > latestRows.length
      : latest.total > latestRows.length;

  const latestNote =
    latest.total === undefined
      ? `Showing the latest ${LATEST_LIMIT.toLocaleString()} feedback rows.`
      : `Showing the latest ${latestRows.length.toLocaleString()} of ${latest.total.toLocaleString()} feedback rows.`;

  const latestTab: Tab = {
    id: 'latest',
    label: 'Feedback',
    panel: (
      <>
        <NetworkLatest rows={latestRows} chain={chain} />
        {latest.error ? (
          <p className="notice">Could not load this page of feedback: {latest.error}</p>
        ) : null}
        {latestTruncated ? <p className="muted note">{latestNote}</p> : null}
      </>
    ),
  };

  if (latest.total !== undefined) latestTab.count = latest.total;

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
    latestTab,
  ];

  return (
    <>
      <StatTiles tiles={networkTiles(stats)} />
      <NetworkLoadNote loading={loading} olderFailed={olderFailed} onRetry={() => void load()} />
      <ActivityGrid
        label="Activity"
        daily={volume.map((bucket) => ({
          day: bucket.day,
          count: bucket.clean + bucket.revoked,
        }))}
        lastAt={stats.to}
      />
      <NetworkCharts volume={volume} stats={stats} />
      <TabBar tabs={tabs} label="Network views" />
    </>
  );
}
