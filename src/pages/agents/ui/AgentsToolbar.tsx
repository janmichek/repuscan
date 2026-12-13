import { Skeleton } from '../../../shared/ui';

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
  networkCount: number;
  indexedCount: number;
  readingLive: boolean;
};

export function AgentsToolbar({
  envLabel,
  network,
  total,
  loading,
  unindexed,
  networkCount,
  indexedCount,
  readingLive,
}: Props) {
  const countLabel = agentCountLabel(unindexed, loading, total, readingLive);

  return (
    <div className="agents-toolbar">
      <div className="agents-meta">
        <span className="sr-only">
          {envLabel} · {network?.name ?? 'All networks'}
        </span>
        {countLabel}
        {network && readingLive && !unindexed ? (
          <span className="agents-count">Live read · indexing</span>
        ) : null}
        {!network && indexedCount < networkCount ? (
          <span className="agents-count">
            {indexedCount} of {networkCount} indexed
          </span>
        ) : null}
      </div>
    </div>
  );
}
