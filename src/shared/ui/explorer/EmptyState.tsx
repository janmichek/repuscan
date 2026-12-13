import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

type Props = {
  icon?: LucideIcon;
  title: string;
  hint?: ReactNode;
  action?: ReactNode;
  compact?: boolean;
  titleLevel?: 1 | 2;
};

/** A quiet, deliberate stand-in for a table, tab or panel with no rows. */
export function EmptyState({ icon: Icon, title, hint, action, compact, titleLevel = 2 }: Props) {
  return (
    <div className={`empty-state${compact ? ' compact' : ''}`} role="status">
      {Icon ? (
        <span className="empty-state-mark" aria-hidden="true">
          <Icon size={compact ? 15 : 19} strokeWidth={1.8} />
        </span>
      ) : null}
      {titleLevel === 1 ? (
        <h1 className="empty-state-title">{title}</h1>
      ) : (
        <h2 className="empty-state-title">{title}</h2>
      )}
      {hint ? <p className="empty-state-hint">{hint}</p> : null}
      {action ? <div className="empty-state-action">{action}</div> : null}
    </div>
  );
}
