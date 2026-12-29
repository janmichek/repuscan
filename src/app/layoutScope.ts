import { ALL_NETWORKS, CHAINS, DEFAULT_CHAIN, findChainBySlug } from '../shared/lib/explorer';
import type { NetworkEnv } from '../shared/lib/explorer';

export function activeSlug(pathname: string, env: NetworkEnv) {
  const match = pathname.match(/^\/(?:agents|owners|reviewers|feedbacks|network)\/([^/]+)/);
  const slug = match?.[1];
  const chain = slug && slug !== ALL_NETWORKS ? findChainBySlug(slug) : undefined;
  const fallback = CHAINS.find((item) => item.testnet === (env === 'testnet')) ?? DEFAULT_CHAIN;
  const active = chain && chain.testnet === (env === 'testnet') ? chain : fallback;

  return {
    slug,
    chain,
    active,
    listSlug: slug === ALL_NETWORKS ? ALL_NETWORKS : active.slug,
    unknown: Boolean(slug && !chain && slug !== ALL_NETWORKS),
  };
}
