import { getAddress } from 'viem';
import { describe, expect, it } from 'vitest';
import type { AgentSummary, ListOptions } from '../../../shared/lib/explorer';
import { liveAgentPage } from './liveAgents';

const agent: AgentSummary = {
  chainId: 1,
  tokenId: 56785n,
  owner: getAddress('0x1111111111111111111111111111111111111111'),
  agentURI: null,
};

const read = (seen: ListOptions[]) => async () => ({
  listAgents: async (options: ListOptions) => {
    seen.push(options);

    return { items: [agent], hasMore: true };
  },
});

describe('liveAgentPage', () => {
  it('leaves the registry total unset when the chain source has no count', async () => {
    const page = await liveAgentPage(
      {
        chainId: 1,
        page: 0,
        pageSize: 25,
        rated: false,
        q: '',
        sort: null,
        order: 'desc',
      },
      async () => ({
        listAgents: async () => ({ items: [agent], hasMore: true }),
      })
    );

    expect(page.items).toHaveLength(1);
    expect(page.hasMore).toBe(true);
    expect(page.total).toBeUndefined();
  });

  it('passes feedback and registration sorts to the live source', async () => {
    const seen: ListOptions[] = [];

    const query = {
      chainId: 1,
      page: 0,
      pageSize: 25,
      rated: false,
      q: '',
      order: 'desc' as const,
    };

    await liveAgentPage({ ...query, sort: 'feedback' }, read(seen));
    await liveAgentPage({ ...query, sort: 'registered' }, read(seen));

    expect(seen).toEqual([
      expect.objectContaining({ sort: 'feedback' }),
      expect.objectContaining({ sort: 'createdAt' }),
    ]);
  });

  it('does not ask a live source to sort by score', async () => {
    const seen: ListOptions[] = [];

    await liveAgentPage(
      {
        chainId: 1,
        page: 0,
        pageSize: 25,
        rated: false,
        q: '',
        sort: 'score',
        order: 'desc',
      },
      read(seen)
    );

    expect(seen[0]).not.toHaveProperty('sort');
  });
});
