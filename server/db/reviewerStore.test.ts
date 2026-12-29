import { describe, expect, it } from 'vitest';
import type { QueryParam, Sql } from './client';
import { createReviewerStore } from './reviewerStore';

type Call = { query: string; params: readonly QueryParam[] };

const CLIENT = '0x2222222222222222222222222222222222222222';
const OTHER = '0x3333333333333333333333333333333333333333';

const PAGE = {
  address: CLIENT,
  reviews: '3',
  agents: '1',
  chain_ids: ['8453', '1'],
};

const TOTAL = { total: '1', reviews: '3' };

type FeedbackRow = {
  client_address: string;
  chain_id: string;
  token_id: string;
  value_scaled: number;
  tag1: string | null;
  revoked: boolean;
  created_at: number;
  agent_name?: string | null;
  agent_image_url?: string | null;
  agent_uri?: string | null;
};

function row(over: Partial<FeedbackRow> = {}): FeedbackRow {
  return {
    client_address: CLIENT,
    chain_id: '8453',
    token_id: '42',
    value_scaled: 80,
    tag1: 'starred',
    revoked: false,
    created_at: 1_700_000_000,
    ...over,
  };
}

function fakeSql(results: {
  page?: object[];
  total?: object[];
  rows?: object[];
  flagged?: object[];
}) {
  const calls: Call[] = [];

  const db: Sql = {
    async query(query, params = []) {
      calls.push({ query, params });

      if (query.includes('GROUP BY f.client_address')) return results.page ?? [];

      if (query.includes('COUNT(DISTINCT f.client_address)')) return results.total ?? [];

      if (query.includes('WITH scoped AS')) return results.flagged ?? [];

      return results.rows ?? [];
    },
    async transaction<T>(run: (tx: Sql) => Promise<T>) {
      return run(db);
    },
    async close() {},
  };

  return { db, calls };
}

describe('reviewerStore', () => {
  it('pages reviewers and raises their flags from their rows', async () => {
    const { db, calls } = fakeSql({
      page: [PAGE],
      total: [TOTAL],
      rows: [row(), row(), row()],
      flagged: [row(), row(), row(), row({ client_address: OTHER, token_id: '7' })],
    });

    const directory = await createReviewerStore(db).listReviewers({});

    expect(directory.items).toEqual([
      {
        address: CLIENT,
        reviews: 3,
        agents: 1,
        ratingAverage: 80,
        chainIds: [1, 8453],
        flags: ['single-agent'],
      },
    ]);
    expect(directory).toMatchObject({ total: 1, reviews: 3, flagged: 1, hasMore: false });
    expect(calls).toHaveLength(4);
    expect(calls[0]?.params).toEqual([25, 0]);
    expect(calls[2]?.query).toContain('WITH scoped AS');
    expect(calls[3]?.params).toEqual([[CLIENT]]);
  });

  it('reads the next page and flags more rows behind it', async () => {
    const { db } = fakeSql({
      page: [{ ...PAGE, address: OTHER, reviews: '1', agents: '1' }],
      total: [{ total: '60', reviews: '90' }],
      rows: [
        row({
          client_address: OTHER,
          token_id: '7',
          revoked: true,
          created_at: 1_700_000_200,
        }),
      ],
    });

    const directory = await createReviewerStore(db).listReviewers({ page: 1, pageSize: 25 });

    expect(directory).toMatchObject({ total: 60, reviews: 90, hasMore: true });
    expect(directory.items[0]).toMatchObject({ address: OTHER, reviews: 1, flags: [] });
  });

  it('skips reviewer rows when the page is empty', async () => {
    const { db, calls } = fakeSql({
      page: [],
      total: [{ total: '0', reviews: '0' }],
    });

    const directory = await createReviewerStore(db).listReviewers({ page: 2 });

    expect(directory).toEqual({ items: [], total: 0, reviews: 0, flagged: 0, hasMore: false });
    expect(calls).toHaveLength(3);
  });

  it('scopes both the page and the rows by environment and chain', async () => {
    const { db, calls } = fakeSql({ page: [PAGE], total: [TOTAL], rows: [row()] });

    await createReviewerStore(db).listReviewers({ env: 'mainnet', chain: 8453, pageSize: 10 });

    expect(calls[0]?.query).toContain('f.chain_id = ANY($1)');
    expect(calls[0]?.query).toContain('f.chain_id = $2');
    expect(calls[0]?.params).toEqual([expect.any(Array), 8453, 10, 0]);
    expect(calls[2]?.params).toEqual([expect.any(Array), 8453]);
    expect(calls[3]?.query).toContain('f.client_address = ANY($3)');
    expect(calls[3]?.params).toEqual([expect.any(Array), 8453, [CLIENT]]);
  });

  it('builds a directory from the scope alone', async () => {
    const { db, calls } = fakeSql({ page: [PAGE], total: [TOTAL], rows: [row()] });

    await createReviewerStore(db).listReviewers({});

    expect(calls[0]?.query).not.toContain('WHERE');
    expect(calls[3]?.query).toContain('WHERE f.client_address = ANY($1)');
  });

  it('keeps functionality when no aggregate row comes back', async () => {
    const { db } = fakeSql({ page: [], total: [] });

    const directory = await createReviewerStore(db).listReviewers({});

    expect(directory).toEqual({ items: [], total: 0, reviews: 0, flagged: 0, hasMore: false });
  });

  it('leaves a reviewer without rows unrated and unflagged', async () => {
    const { db } = fakeSql({ page: [PAGE], total: [TOTAL], rows: [] });

    const directory = await createReviewerStore(db).listReviewers({});

    expect(directory.items[0]).toMatchObject({
      address: CLIENT,
      ratingAverage: null,
      flags: [],
    });
    expect(directory.flagged).toBe(0);
  });
});

describe('getReviewerProfile', () => {
  it('precomputes one reviewer from the index rows with agent metadata and daily activity', async () => {
    const { db, calls } = fakeSql({
      rows: [
        row({
          token_id: '42',
          created_at: 1_700_000_000,
          agent_name: 'Atlas',
          agent_image_url: 'https://example.test/atlas.png',
          agent_uri: 'https://example.test/atlas.json',
        }),
        row({ token_id: '43', created_at: 1_700_000_100 }),
        row({ token_id: '44', created_at: 1_700_100_000 }),
        row({ client_address: OTHER, token_id: '7' }),
      ],
    });

    const profile = await createReviewerStore(db).getReviewerProfile(CLIENT, {});

    expect(calls[0]?.query).toContain('lower(f.client_address) = lower($1)');
    expect(calls[0]?.query).toContain('WHERE lower(f.client_address)');
    expect(calls[0]?.params).toEqual([CLIENT]);
    const day = Math.floor(1_700_000_000 / 86_400) * 86_400;

    expect(profile).toMatchObject({
      address: CLIENT,
      rows: 3,
      agents: 3,
      activity: [
        { day, count: 2 },
        { day: Math.floor(1_700_100_000 / 86_400) * 86_400, count: 1 },
      ],
    });
    expect(profile.perAgent.find((agent) => agent.tokenId === '42')).toMatchObject({
      agentName: 'Atlas',
      agentImageUrl: 'https://example.test/atlas.png',
      agentUri: 'https://example.test/atlas.json',
    });
  });

  it('scopes the profile query and tolerates an empty result', async () => {
    const { db, calls } = fakeSql({ rows: [] });

    const profile = await createReviewerStore(db).getReviewerProfile(CLIENT, {
      env: 'mainnet',
      chain: 8453,
    });

    expect(calls[0]?.query).toContain('f.chain_id = ANY($1)');
    expect(calls[0]?.query).toContain('f.chain_id = $2');
    expect(calls[0]?.query).toContain('AND lower(f.client_address) = lower($3)');
    expect(calls[0]?.params).toEqual([expect.any(Array), 8453, CLIENT]);
    expect(profile).toMatchObject({ rows: 0, agents: 0, perAgent: [], activity: [] });
  });
});
