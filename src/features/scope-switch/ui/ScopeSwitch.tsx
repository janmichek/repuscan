import { useNavigate, useRouterState } from '@tanstack/react-router';
import { useRef, useState } from 'react';
import {
  ALL_NETWORKS,
  chainsForEnv,
  findChainBySlug,
  useNetworkEnv,
  type NetworkEnv,
} from '../../../shared/lib/explorer';
import { ChainIcon, useDismiss } from '../../../shared/ui';
import { ScopeOptions, type ScopeGroup } from './ScopeOptions';

type ListRoute =
  | '/agents/$slug'
  | '/network/$slug'
  | '/owners/$slug'
  | '/reviewers/$slug'
  | '/feedbacks/$slug';

type Props = {
  /** Current route slug, including the `all` scope. */
  slug: string;
  /** The chain the route resolves to; used when the current route is a detail page. */
  activeSlug: string;
};

const ENVS: { value: NetworkEnv; label: string }[] = [
  { value: 'mainnet', label: 'Mainnet' },
  { value: 'testnet', label: 'Testnet' },
];

function routeFor(base: string): ListRoute {
  switch (base) {
    case 'network':
      return '/network/$slug';
    case 'owners':
      return '/owners/$slug';
    case 'reviewers':
      return '/reviewers/$slug';
    case 'feedbacks':
      return '/feedbacks/$slug';
    default:
      return '/agents/$slug';
  }
}

/**
 * One header control owns both axes of the scope: the chain and its
 * environment. The menu lists mainnet and testnet as groups, so changing from
 * a mainnet chain to a testnet chain is one pick instead of two.
 */
export function ScopeSwitch({ slug, activeSlug }: Props) {
  const [env, setEnv] = useNetworkEnv();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  useDismiss(root, open, () => setOpen(false));

  const selected = slug === ALL_NETWORKS ? ALL_NETWORKS : activeSlug;
  const selectedChain = selected === ALL_NETWORKS ? undefined : findChainBySlug(selected);
  const allowAll = !pathname.startsWith('/network/');
  const base = pathname.split('/')[1] ?? '';
  const scopeLabel = selectedChain?.name ?? 'All networks';
  const envLabel = env === 'testnet' ? 'Testnet' : 'Mainnet';

  const groups: ScopeGroup[] = ENVS.map((group) => ({
    ...group,
    options: [
      ...(allowAll ? [{ value: ALL_NETWORKS, label: 'All networks' }] : []),
      ...chainsForEnv(group.value).map((chain) => ({
        value: chain.slug,
        label: chain.name,
        chainId: chain.chainId,
      })),
    ],
  }));

  function pick(nextEnv: NetworkEnv, value: string) {
    setOpen(false);

    if (nextEnv === env && value === selected) return;

    if (nextEnv !== env) setEnv(nextEnv);

    const target = value === ALL_NETWORKS && base === 'network' ? activeSlug : value;
    void navigate({ to: routeFor(base), params: { slug: target } });
  }

  return (
    <div className="select-root scope-switch" ref={root}>
      <button
        type="button"
        className="select-trigger compact"
        aria-haspopup="listbox"
        aria-expanded={open}
        data-state={open ? 'open' : 'closed'}
        onClick={() => setOpen((next) => !next)}
      >
        <span className="sr-only">Network and environment: </span>
        <span className="select-value">
          {selectedChain ? (
            <ChainIcon chainId={selectedChain.chainId} name={selectedChain.name} size={15} />
          ) : null}
          <span className="scope-label">{scopeLabel}</span>
          <span className="scope-env" data-env={env}>
            {envLabel}
          </span>
        </span>
        <span className="select-icon" aria-hidden="true">
          ▾
        </span>
      </button>
      {open ? (
        <div
          className="select-content scope-content"
          role="listbox"
          aria-label="Network and environment"
          data-state="open"
        >
          <ScopeOptions groups={groups} env={env} selected={selected} onPick={pick} />
        </div>
      ) : null}
    </div>
  );
}
