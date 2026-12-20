import type { ReactNode } from 'react';

type Props = {
  title: string;
  hint?: ReactNode;
  action?: ReactNode;
  compact?: boolean;
  titleLevel?: 1 | 2;
  /** Live-region role: `status` for empty content, `alert` for a failed page load. */
  role?: 'status' | 'alert';
};

/** A quiet, deliberate stand-in for a table, tab or panel with no rows. */
export function EmptyState({
  title,
  hint,
  action,
  compact,
  titleLevel = 2,
  role = 'status',
}: Props) {
  return (
    <div className={`empty-state${compact ? ' compact' : ''}`} role={role}>
      {titleLevel === 1 ? (
        <h1 className="empty-state-title">{title}</h1>
      ) : (
        <h2 className="empty-state-title">{title}</h2>
      )}
      {hint ? <div className="empty-state-hint">{hint}</div> : null}
      {action ? <div className="empty-state-action">{action}</div> : null}
    </div>
  );
}
