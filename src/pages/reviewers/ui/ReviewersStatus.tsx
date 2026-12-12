import { formatDuration } from '../../../shared/lib/explorer';
import type { ChainFailure } from '../../../shared/lib/explorer';
import { TableSkeleton } from '../../../shared/ui';

type Props = {
  failed: ChainFailure[];
  loaded: boolean;
  error: string | undefined;
  headers: string[];
  sampled: boolean;
  stale: boolean;
  staleSeconds: number;
  indexError?: string | undefined;
  onRetry: () => void;
  onRetryIndex: () => void;
};

function staleNote(seconds: number): string {
  if (seconds < 60) return 'The index has not caught up with the chains; totals and flags may lag.';

  return `The index last synced ${formatDuration(seconds)} ago; totals and flags may lag the chains.`;
}

function indexNotice(
  indexError: string | undefined,
  sampled: boolean,
  loaded: boolean,
  onRetryIndex: () => void
) {
  if (indexError) {
    return (
      <p className="notice">
        Could not load the reviewer index: {indexError}{' '}
        <button type="button" onClick={onRetryIndex}>
          Retry
        </button>
      </p>
    );
  }

  if (sampled && loaded) {
    return (
      <p className="notice">
        The index is unavailable; this is a live sample of the newest feedback, not the full
        directory.
      </p>
    );
  }

  return null;
}

function failedNotice(failed: ChainFailure[], loaded: boolean) {
  if (!loaded || failed.length === 0) return null;

  return (
    <p className="notice">
      Could not load feedback on {failed.map((failure) => failure.chain.name).join(', ')}; those
      networks are left out.
    </p>
  );
}

export function ReviewersStatus({
  failed,
  loaded,
  error,
  headers,
  sampled,
  stale,
  staleSeconds,
  indexError,
  onRetry,
  onRetryIndex,
}: Props) {
  return (
    <>
      {stale && loaded ? <p className="notice">{staleNote(staleSeconds)}</p> : null}

      {indexNotice(indexError, sampled, loaded, onRetryIndex)}

      {failedNotice(failed, loaded)}

      {error ? (
        <p className="notice">
          Could not load feedback: {error}{' '}
          <button type="button" onClick={onRetry}>
            Retry
          </button>
        </p>
      ) : null}

      {!error && !loaded ? (
        <TableSkeleton
          label="Loading reviewers"
          headers={headers}
          numeric={['Reviews', 'Agents', 'Average']}
        />
      ) : null}
    </>
  );
}
