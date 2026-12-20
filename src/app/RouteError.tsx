import * as Sentry from '@sentry/react';
import { Link, useRouter, type ErrorComponentProps } from '@tanstack/react-router';
import { useEffect } from 'react';
import { ALL_NETWORKS } from '../shared/lib/explorer';
import { EmptyState } from '../shared/ui';

/** Root error boundary: TanStack catches route errors before they reach `main.tsx`. */
export function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  const message = error instanceof Error ? error.message : 'Unexpected error';

  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  function retry() {
    reset();
    void router.invalidate();
  }

  return (
    <EmptyState
      role="alert"
      titleLevel={1}
      title="This page could not load"
      hint={message}
      action={
        <>
          <button type="button" className="btn btn-primary" onClick={retry}>
            Try again
          </button>{' '}
          <Link to="/agents/$slug" params={{ slug: ALL_NETWORKS }}>
            Back to agents
          </Link>
        </>
      }
    />
  );
}
