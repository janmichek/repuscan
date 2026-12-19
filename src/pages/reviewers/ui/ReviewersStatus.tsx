import { TableSkeleton } from '../../../shared/ui';

type Props = {
  loaded: boolean;
  error: string | undefined;
  headers: string[];
  indexError?: string | undefined;
  onRetry: () => void;
  onRetryIndex: () => void;
};

function indexNotice(indexError: string | undefined, onRetryIndex: () => void) {
  if (!indexError) return null;

  return (
    <p className="notice">
      Could not load the reviewer index: {indexError}{' '}
      <button type="button" onClick={onRetryIndex}>
        Retry
      </button>
    </p>
  );
}

export function ReviewersStatus({
  loaded,
  error,
  headers,
  indexError,
  onRetry,
  onRetryIndex,
}: Props) {
  return (
    <>
      {loaded ? indexNotice(indexError, onRetryIndex) : null}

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
