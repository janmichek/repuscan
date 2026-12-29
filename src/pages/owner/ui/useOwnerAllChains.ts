import { fetchAgents, type AgentListQuery } from '../../../shared/api';
import {
  CHAINS,
  useAsync,
  type AgentSummary,
  type ChainInfo,
  type IndexedAgent,
  type ReputationSummary,
} from '../../../shared/lib/explorer';
import { apiSort, groupByChain, scoresOf, summaryOf } from './ownerAgentSummary';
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

/** Every agent the address owns across every catalog chain, grouped per chain. */
export function useOwnerAllChains({ address, sort, order }: Args) {
  return useAsync(async () => {
    if (!address) return [];

    const indexed = await readOwned(address, sort, order);
    const byChain = new Map(groupByChain(indexed).map((group) => [group.chainId, group.items]));
    const groups: OwnerChainGroup[] = [];

    for (const chain of CHAINS) {
      const list = byChain.get(chain.chainId);

      if (!list?.length) continue;

      groups.push({
        chain,
        items: list.map(summaryOf),
        scores: scoresOf(list),
      });
    }

    return groups;
  }, [address, sort, order]);
}
