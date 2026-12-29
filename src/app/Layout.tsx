import { Link, Outlet, useRouterState } from '@tanstack/react-router';
import { ChainName, EmptyState } from '../shared/ui';
import { CHAINS } from '../shared/lib/explorer';
import {
  sourceFor,
  useAsync,
  useNetworkEnv,
  useScrollToHash,
  useStarCount,
  useStarsSync,
} from '../shared/lib/explorer';
import { activeSlug } from './layoutScope';
import { Topbar } from './Topbar';
import { useTableScrollFocus } from './useTableScrollFocus';

export function Layout() {
  const [env] = useNetworkEnv();
  const starCount = useStarCount();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const scope = activeSlug(pathname, env);
  useScrollToHash();
  useTableScrollFocus(pathname);
  useStarsSync();

  const isAgentsList = /^\/agents\/[^/]+$/.test(pathname);

  const source = useAsync(
    () => (scope.chain ? sourceFor(scope.chain) : Promise.resolve(undefined)),
    [scope.chain?.chainId]
  );

  return (
    <>
      <Topbar
        activeSlug={scope.active.slug}
        routeSlug={scope.slug ?? scope.active.slug}
        listSlug={scope.listSlug}
        starCount={starCount}
        resolved={source.data}
        showSource={Boolean(scope.chain) && !isAgentsList}
      />
      <main>
        {scope.unknown ? (
          <EmptyState
            titleLevel={1}
            title={`Unknown network “${scope.slug}”`}
            hint={
              <>
                <p>Supported networks:</p>
                <ul className="plain">
                  {CHAINS.map((chain) => (
                    <li key={chain.chainId}>
                      <Link to="/agents/$slug" params={{ slug: chain.slug }}>
                        <ChainName chainId={chain.chainId} name={chain.name} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            }
          />
        ) : (
          <div className="page">
            <Outlet />
          </div>
        )}
      </main>
    </>
  );
}
