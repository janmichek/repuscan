import { isAddress } from 'viem';
import type { AgentListQuery } from '../../../shared/api';
import type {
  AgentSummary,
  IndexedAgent,
  RegistrationFile,
  ReputationSummary,
} from '../../../shared/lib/explorer';
import type { OwnerSort } from './ownerSearch';

export function apiSort(sort: OwnerSort | null): NonNullable<AgentListQuery['sort']> {
  if (sort === 'id') return 'tokenId';

  if (sort === 'feedback') return 'feedback';

  return 'registered';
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

export function summaryOf(agent: IndexedAgent): AgentSummary {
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

export function scoresOf(items: IndexedAgent[]): Map<bigint, ReputationSummary> {
  const scores = new Map<bigint, ReputationSummary>();

  for (const agent of items) {
    scores.set(agent.tokenId, { count: agent.feedbackCount, average: agent.rawAverage ?? 0 });
  }

  return scores;
}

export function groupByChain(items: IndexedAgent[]): {
  chainId: number;
  items: IndexedAgent[];
}[] {
  const byChain = new Map<number, IndexedAgent[]>();

  for (const item of items) {
    const list = byChain.get(item.chainId) ?? [];
    list.push(item);
    byChain.set(item.chainId, list);
  }

  return [...byChain.entries()].map(([chainId, list]) => ({ chainId, items: list }));
}
