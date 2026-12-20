import { Link } from '@tanstack/react-router';
import { EmptyState } from '../../../shared/ui';

export function NotFoundPage() {
  return (
    <EmptyState
      titleLevel={1}
      title="Page not found"
      hint="That path is not part of the explorer. The agent directory is the fastest way back."
      action={
        <Link to="/agents/$slug" params={{ slug: 'all' }} className="btn btn-primary">
          Browse agents
        </Link>
      }
    />
  );
}
