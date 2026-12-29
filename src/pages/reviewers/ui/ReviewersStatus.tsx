import { ErrorState, TableSkeleton } from '../../../shared/ui';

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
    <ErrorState
      message={`Could not load the reviewer index: ${indexError}`}
      onRetry={onRetryIndex}
      titleLevel={2}
      compact
    />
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
        <ErrorState
          message={`Could not load feedback: ${error}`}
          onRetry={onRetry}
          titleLevel={2}
        />
      ) : null}

      {!error && !loaded ? (
        <TableSkeleton
          label="Loading reviewers"
          headers={headers}
          numeric={['Reviews', 'Agents reviewed', 'Avg rating']}
        />
      ) : null}
    </>
  );
}
