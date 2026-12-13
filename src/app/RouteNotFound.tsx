import { Link } from '@tanstack/react-router';
import { ALL_NETWORKS } from '../shared/lib/explorer';

export function RouteNotFound() {
  return (
    <section className="state">
      <h1>Page not found</h1>
      <p className="muted">That URL does not match a repuscan page.</p>
      <Link to="/agents/$slug" params={{ slug: ALL_NETWORKS }}>
        Browse agents
      </Link>
    </section>
  );
}
