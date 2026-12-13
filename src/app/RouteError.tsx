import * as Sentry from '@sentry/react';
import { Link, useRouter, type ErrorComponentProps } from '@tanstack/react-router';
import { useEffect } from 'react';
import { ALL_NETWORKS } from '../shared/lib/explorer';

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
    <section className="state" role="alert">
      <h1>This page could not load</h1>
      <p className="muted">{message}</p>
      <p>
        <button type="button" onClick={retry}>
          Try again
        </button>{' '}
        <Link to="/agents/$slug" params={{ slug: ALL_NETWORKS }}>
          Back to agents
        </Link>
      </p>
    </section>
  );
}
