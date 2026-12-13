import type { ChainFailure } from '../../../shared/lib/explorer';
import { formatDuration } from '../../../shared/lib/explorer';

type Props = {
  failed: ChainFailure[];
  loaded: boolean;
  sampled: boolean;
  stale: boolean;
  staleSeconds: number;
};

export function FeedbacksStatus({ failed, loaded, sampled, stale, staleSeconds }: Props) {
  return (
    <>
      {stale && loaded ? (
        <p className="notice">
          The index last synced {formatDuration(staleSeconds)} ago; the newest feedback may lag the
          chains.
        </p>
      ) : null}

      {sampled && loaded ? (
        <p className="notice">
          The index is unavailable; this is a live sample of the newest feedback, not the full
          record.
        </p>
      ) : null}

      {failed.length > 0 && loaded ? (
        <p className="notice">
          Could not load feedback on {failed.map((failure) => failure.chain.name).join(', ')}; those
          networks are left out.
        </p>
      ) : null}
    </>
  );
}
