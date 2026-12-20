import { EmptyState } from './EmptyState';

type Props = {
  /** Full message, e.g. `Could not load owners: network failed`. */
  message: string;
  onRetry?: (() => void) | undefined;
  compact?: boolean | undefined;
  titleLevel?: 1 | 2 | undefined;
};

/** Errors use the same quiet blank-state layout as empty tables, with a way back. */
export function ErrorState({ message, onRetry, compact = false, titleLevel = 1 }: Props) {
  return (
    <EmptyState
      compact={compact}
      titleLevel={titleLevel}
      title={message}
      action={
        onRetry ? (
          <button type="button" className="btn btn-primary" onClick={onRetry}>
            Retry
          </button>
        ) : undefined
      }
    />
  );
}
