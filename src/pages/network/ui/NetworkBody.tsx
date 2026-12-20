import type { ChainInfo, FeedbackEvent } from '../../../shared/lib/explorer';
import type { NetworkStats, VolumeBucket } from '../../../shared/lib/explorer';
import { ErrorState } from '../../../shared/ui';
import { NetworkLoading } from './NetworkLoading';
import { NetworkWindow } from './NetworkWindow';

export type NetworkLatest = {
  items: FeedbackEvent[];
  total?: number | undefined;
  loading: boolean;
  indexed: boolean;
  error: string | undefined;
};

type Props = {
  chain: ChainInfo;
  error: string | undefined;
  stats: NetworkStats | undefined;
  volume: VolumeBucket[];
  loading: boolean;
  olderFailed: boolean;
  load: () => Promise<void>;
  latest: NetworkLatest;
};

export function NetworkBody({
  chain,
  error,
  stats,
  volume,
  loading,
  olderFailed,
  load,
  latest,
}: Props) {
  return (
    <>
      {error ? (
        <ErrorState
          message={`Could not load the feed: ${error}`}
          onRetry={() => void load()}
          titleLevel={2}
        />
      ) : null}
      {!error && (loading || !stats) ? <NetworkLoading /> : null}
      {!error && stats && !loading ? (
        <NetworkWindow
          chain={chain}
          stats={stats}
          volume={volume}
          loading={loading}
          olderFailed={olderFailed}
          load={load}
          latest={latest}
        />
      ) : null}
    </>
  );
}
