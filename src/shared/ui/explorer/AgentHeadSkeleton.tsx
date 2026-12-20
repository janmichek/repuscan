import { Skeleton } from './Skeleton';

export function AgentHeadSkeleton({ tabs = false }: { tabs?: boolean }) {
  return (
    <section aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading agent</span>
      <div className="entity-head">
        <div className="entity-head-mark">
          <Skeleton width="64px" height="64px" radius="14px" />
        </div>
        <div className="entity-head-body">
          <div className="skeleton-stack">
            <Skeleton width="14em" height="2.4em" />
            <Skeleton width="8em" height="1em" />
          </div>
        </div>
      </div>
      {tabs ? (
        <div className="tabs" aria-hidden="true">
          <div className="tabbar">
            {['details', 'identity', 'feedback', 'history'].map((slot) => (
              <Skeleton key={slot} width="7em" height="44px" radius="8px" />
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
