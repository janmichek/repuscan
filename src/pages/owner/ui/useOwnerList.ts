import type { Address } from 'viem';
import { fetchAgents } from '../../../shared/api';
import {
  identityAbi,
  scopeIndexState,
  sourceFor,
  useAsync,
  useNetworksStatus,
  type AgentSummary,
  type ChainInfo,
  type ReputationSummary,
} from '../../../shared/lib/explorer';
import type { ListOptions } from '../../../shared/lib/explorer';
import { apiSort, scoresOf, summaryOf } from './ownerAgentSummary';
import type { OwnerOrder, OwnerSort } from './ownerSearch';

type OwnerList = {
  items: AgentSummary[];
  total?: number | undefined;
  hasMore: boolean;
  owned: number | undefined;
  sourceKind: 'index' | 'subgraph' | 'rpc';
  scores?: Map<bigint, ReputationSummary>;
};

type Args = {
  chain: ChainInfo | undefined;
  address: Address | undefined;
  page: number;
  pageSize: number;
  sort: OwnerSort | null;
  order: OwnerOrder;
};

type Loaded = { chain: ChainInfo; address: Address } & Args;

async function loadIndexed(input: Loaded): Promise<OwnerList | undefined> {
  try {
    const indexed = await fetchAgents({
      owner: input.address,
      chain: input.chain.chainId,
      page: input.page,
      pageSize: input.pageSize,
      sort: apiSort(input.sort),
      order: input.order,
    });

    return {
      items: indexed.items.map(summaryOf),
      total: indexed.total,
      hasMore: indexed.hasMore,
      owned: indexed.total,
      sourceKind: 'index',
      scores: scoresOf(indexed.items),
    } satisfies OwnerList;
  } catch {
    return undefined;
  }
}

async function loadLive(input: Loaded): Promise<OwnerList> {
  const { chain, address, page, pageSize, sort, order } = input;
  const { source, rpcClient } = await sourceFor(chain);
  const options: ListOptions = { page, pageSize, owner: address };

  if (sort === 'id') options.sort = 'tokenId';

  if (sort === 'created') options.sort = 'createdAt';

  if (sort) options.order = order;

  const listed = await source.listAgents(options);
  let owned = listed.total;

  if (owned === undefined) {
    try {
      const balance = await rpcClient.readContract({
        address: chain.identity,
        abi: identityAbi,
        functionName: 'balanceOf',
        args: [address],
      });

      owned = Number(balance);
    } catch {
      owned = undefined;
    }
  }

  return {
    items: listed.items,
    total: listed.total,
    hasMore: listed.hasMore,
    owned,
    sourceKind: source.kind,
  };
}

export function useOwnerList(args: Args) {
  const { chain, address, page, pageSize, sort, order } = args;
  const status = useNetworksStatus();
  const index = scopeIndexState(chain ? [chain.chainId] : [], status.data);

  return useAsync(async () => {
    if (!address || !chain || !status.isFetched) return null;

    const input: Loaded = { ...args, chain, address };

    if (index.available) {
      const indexed = await loadIndexed(input);

      if (indexed) return indexed;
    }

    return loadLive(input);
  }, [chain?.chainId, address, page, pageSize, sort, order, status.isFetched, index.available]);
}
