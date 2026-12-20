import { isAddress } from 'viem';
import { fetchAgents, type AgentListQuery } from '../../../shared/api';
import {
  CHAINS,
  useAsync,
  type AgentSummary,
  type ChainInfo,
  type IndexedAgent,
  type RegistrationFile,
  type ReputationSummary,
} from '../../../shared/lib/explorer';
import type { OwnerOrder, OwnerSort } from './ownerSearch';

const PAGE_SIZE = 100;

export type OwnerChainGroup = {
  chain: ChainInfo;
  items: AgentSummary[];
  scores: Map<bigint, ReputationSummary>;
};

type Args = {
  address: string | undefined;
  sort: OwnerSort | null;
  order: OwnerOrder;
};

function apiSort(sort: OwnerSort | null): NonNullable<AgentListQuery['sort']> {
  return sort === 'id' ? 'tokenId' : 'registered';
}

async function readOwned(
  address: string,
  sort: OwnerSort | null,
  order: OwnerOrder
): Promise<IndexedAgent[]> {
  const items: IndexedAgent[] = [];
  let page = 0;

  for (;;) {
    const query: AgentListQuery = {
      owner: address,
      page,
      pageSize: PAGE_SIZE,
      sort: apiSort(sort),
      order,
    };

    const result = await fetchAgents(query);

    for (const item of result.items) items.push(item);

    if (!result.hasMore || result.items.length === 0) break;

    page += 1;
  }

  return items;
}

function toOwner(owner: string | null): AgentSummary['owner'] {
  return owner && isAddress(owner, { strict: false }) ? owner : null;
}

function registrationOf(agent: IndexedAgent): RegistrationFile {
  return {
    name: agent.name,
    description: agent.description,
    image: agent.imageUrl,
    x402Support: agent.x402,
    services: agent.protocols.map((name) => ({ name, endpoint: '' })),
    supportedTrust: [],
    raw: null,
  };
}

function summaryOf(agent: IndexedAgent): AgentSummary {
  const summary: AgentSummary = {
    chainId: agent.chainId,
    tokenId: agent.tokenId,
    owner: toOwner(agent.owner),
    agentURI: agent.agentUri ?? null,
    totalFeedback: agent.feedbackCount,
  };

  if (agent.createdAt !== undefined) summary.createdAt = agent.createdAt;

  if (agent.name || agent.description || agent.imageUrl || agent.protocols.length > 0) {
    summary.file = registrationOf(agent);
  } else if (!agent.agentUri) {
    summary.file = null;
  }

  return summary;
}

function scoresOf(items: IndexedAgent[]): Map<bigint, ReputationSummary> {
  const scores = new Map<bigint, ReputationSummary>();

  for (const agent of items) {
    scores.set(agent.tokenId, { count: agent.feedbackCount, average: agent.rawAverage ?? 0 });
  }

  return scores;
}

function groupByChain(items: IndexedAgent[]): OwnerChainGroup[] {
  const byChain = new Map<number, IndexedAgent[]>();

  for (const item of items) {
    const list = byChain.get(item.chainId) ?? [];
    list.push(item);
    byChain.set(item.chainId, list);
  }

  const groups: OwnerChainGroup[] = [];

  for (const chain of CHAINS) {
    const list = byChain.get(chain.chainId);

    if (!list?.length) continue;

    groups.push({ chain, items: list.map(summaryOf), scores: scoresOf(list) });
  }

  return groups;
}

/** Every agent the address owns across every catalog chain, grouped per chain. */
export function useOwnerAllChains({ address, sort, order }: Args) {
  return useAsync(async () => {
    if (!address) return [];

    return groupByChain(await readOwned(address, sort, order));
  }, [address, sort, order]);
}
