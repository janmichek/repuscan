import { useParams } from '@tanstack/react-router';
import {
  ALL_NETWORKS,
  DEFAULT_CHAIN,
  findChainBySlug,
  useNetworkEnv,
  usePinnedAgents,
  useStarred,
} from '../../../shared/lib/explorer';
import { useAgentsFeed } from './useAgentsFeed';
import { useAgentsSearchState } from './useAgentsSearchState';

function routeChainOf(slug: string) {
  if (slug === ALL_NETWORKS) return undefined;

  return findChainBySlug(slug);
}

export function useAgentsView() {
  const { slug } = useParams({ from: '/agents/$slug' });
  const [env] = useNetworkEnv();
  const state = useAgentsSearchState();
  const routeChain = routeChainOf(slug);
  const scopeChainId = state.chainQuery ?? routeChain?.chainId;

  const feed = useAgentsFeed({
    env,
    page: state.page,
    pageSize: state.pageSize,
    rated: state.rated,
    q: state.q,
    chainQuery: scopeChainId,
    sort: state.sort,
    order: state.order,
  });

  const stars = useStarred();

  const pinned = usePinnedAgents({
    items: feed.agentsQuery.data?.items ?? [],
    chains: feed.chains,
    chainId: feed.selectedChain?.chainId,
    search: state.q,
    stars,
  });

  return {
    slug,
    env,
    state,
    feed,
    pinned,
    walletSlug: feed.selectedChain?.slug ?? DEFAULT_CHAIN.slug,
  };
}
