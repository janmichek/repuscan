import type { ChainInfo, FeedbackEvent } from '../../../shared/lib/explorer';
import type { NetworkStats, VolumeBucket } from '../../../shared/lib/explorer';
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
  indexed: boolean;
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
  indexed,
  load,
  latest,
}: Props) {
  return (
    <>
      <p className="lede">
        Every feedback row on this chain, {indexed ? 'from the index' : 'read live'}.
      </p>
      {error ? (
        <p className="notice">
          Could not load the feed: {error}{' '}
          <button type="button" onClick={() => void load()}>
            Retry
          </button>
        </p>
      ) : null}
      {!error && !stats ? <NetworkLoading /> : null}
      {!error && stats ? (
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
