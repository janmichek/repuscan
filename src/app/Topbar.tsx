import { Link, useRouterState } from '@tanstack/react-router';
import { Star } from 'lucide-react';
import { BrandMark, Hint, SourceBadge, WalletMenu } from '../shared/ui';
import { TopbarNav } from './TopbarNav';
import { ScopeSwitch } from '../features/scope-switch';
import { ThemeSwitch } from '../features/theme-picker';
import type { ResolvedSource } from '../shared/lib/explorer';
import { useWallet } from '../shared/lib/explorer';

type Props = {
  activeSlug: string;
  routeSlug: string;
  listSlug: string;
  starCount: number;
  resolved?: ResolvedSource | undefined;
  showSource: boolean;
};

export function Topbar({
  activeSlug,
  routeSlug,
  listSlug,
  starCount,
  resolved,
  showSource,
}: Props) {
  const section = useRouterState({
    select: (state) => state.location.pathname.split('/')[1] ?? '',
  });

  const wallet = useWallet();

  const signedIn = wallet.status === 'connected' && wallet.address !== undefined;

  const activeProps = { className: 'router-link-active' };

  return (
    <header className="topbar">
      <Link
        className="brand"
        to="/agents/$slug"
        params={{ slug: activeSlug }}
        aria-label="repuscan"
      >
        <BrandMark size={28} decorative />
        <span className="brand-word" aria-hidden="true">
          epuscan
        </span>
      </Link>
      <TopbarNav section={section} activeSlug={activeSlug} listSlug={listSlug} />
      <div className="topbar-right">
        <ScopeSwitch slug={routeSlug} activeSlug={activeSlug} />
        {showSource ? <SourceBadge resolved={resolved} /> : null}
        {signedIn ? (
          <Hint text="Starred agents, owners and reviewers" plain>
            <Link
              className="star-link"
              to="/starred"
              activeProps={activeProps}
              aria-label={`Starred (${starCount})`}
            >
              <Star size={15} aria-hidden="true" />
              {starCount > 0 ? <span className="star-count">{starCount}</span> : null}
            </Link>
          </Hint>
        ) : null}
        <WalletMenu activeSlug={activeSlug} />
        <ThemeSwitch />
      </div>
    </header>
  );
}
