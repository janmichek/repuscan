type Props = {
  loading: boolean;
  olderFailed: boolean;
  onRetry: () => void;
};

export function NetworkLoadNote({ loading, olderFailed, onRetry }: Props) {
  if (!loading && !olderFailed) return null;

  return (
    <p className="muted note">
      {loading ? 'Reading older feedback…' : null}
      {olderFailed ? (
        <>
          {loading ? ' ' : null}
          Could not read older feedback.{' '}
          <button type="button" onClick={onRetry}>
            Retry
          </button>
        </>
      ) : null}
    </p>
  );
}
