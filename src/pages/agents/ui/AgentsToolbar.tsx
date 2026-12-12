import { SelectMenu, Skeleton } from '../../../shared/ui';

function agentCountLabel(
  unindexed: boolean,
  loading: boolean,
  total: number | undefined,
  readingLive: boolean
) {
  if (unindexed) return <span className="agents-count">not indexed yet</span>;

  if (loading) return <Skeleton width="7em" height="0.8em" />;

  if (total === undefined) {
    if (readingLive) return null;

    return <Skeleton width="7em" height="0.8em" />;
  }

  return <span className="agents-count">{total.toLocaleString()} registered</span>;
}

type Props = {
  envLabel: string;
  network: { id: number; name: string } | undefined;
  total?: number | undefined;
  loading: boolean;
  unindexed: boolean;
  networkValue: string;
  networks: { id: number; name: string; slug: string }[];
  indexedCount: number;
  readingLive: boolean;
  onNetworkChange: (value: string) => void;
};

export function AgentsToolbar({
  envLabel,
  network,
  total,
  loading,
  unindexed,
  networkValue,
  networks,
  indexedCount,
  readingLive,
  onNetworkChange,
}: Props) {
  const options = [
    { value: 'all', label: 'All networks' },
    ...networks.map((chain) => ({
      value: chain.slug,
      label: chain.name,
      chainId: chain.id,
    })),
  ];

  const countLabel = agentCountLabel(unindexed, loading, total, readingLive);

  return (
    <div className="agents-toolbar">
      <div className="agents-meta">
        <span className="sr-only">
          {envLabel} · {network?.name ?? 'All networks'}
        </span>
        <span className="agents-meta-scope">Chain: {envLabel}</span>
        <span className="agents-meta-label">· Registry:</span>
        <SelectMenu
          compact
          label="Network"
          placeholder="All networks"
          value={networkValue}
          options={options}
          onChange={onNetworkChange}
        />
        {countLabel}
        {network && readingLive && !unindexed ? (
          <span className="agents-count">Live read · indexing</span>
        ) : null}
        {!network && indexedCount < networks.length ? (
          <span className="agents-count">
            {indexedCount} of {networks.length} indexed
          </span>
        ) : null}
      </div>
    </div>
  );
}
