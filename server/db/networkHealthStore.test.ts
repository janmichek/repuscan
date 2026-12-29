import { describe, expect, it } from 'vitest';
import type { QueryParam, Sql } from './client';
import { createNetworkHealthStore } from './networkHealthStore';

type Call = { query: string; params: readonly QueryParam[] };

function fakeSql(rows: object[]) {
  const calls: Call[] = [];

  const db: Sql = {
    async query(query, params = []) {
      calls.push({ query, params });

      return rows;
    },
    async transaction<T>(run: (tx: Sql) => Promise<T>) {
      return run(db);
    },
    async close() {},
  };

  return { db, calls };
}

const DAY = 86_400;
const AT = 1_764_000_000;

type RowFixture = {
  chain_id: number;
  token_id: string;
  client_address: string;
  value_scaled: number;
  tag1: string | null;
  tag2: string | null;
  revoked: boolean;
  created_at: number;
  agent_name: string | null;
  agent_image_url?: string | null;
  agent_uri?: string | null;
  owner: string | null;
  agent_wallet: string | null;
};

const BASE: RowFixture = {
  chain_id: 8453,
  token_id: '7',
  client_address: '0x2222222222222222222222222222222222222222',
  value_scaled: 80,
  tag1: 'starred',
  tag2: null,
  revoked: false,
  created_at: AT,
  agent_name: 'Atlas',
  owner: null,
  agent_wallet: null,
};

function row(client: string, overrides: Partial<RowFixture> = {}): RowFixture {
  return { ...BASE, client_address: client, ...overrides };
}

const CLIENT_A = '0x2222222222222222222222222222222222222222';
const CLIENT_B = '0x3333333333333333333333333333333333333333';

describe('networkHealthStore', () => {
  it('analyses the whole chain from one query', async () => {
    const { db, calls } = fakeSql([row(CLIENT_A), row(CLIENT_B)]);

    const health = await createNetworkHealthStore(db).getHealth(8453);

    expect(health?.rows).toBe(2);
    expect(health?.reviewers).toBe(2);
    expect(health?.average).toBe(80);
    expect(health?.volume).toEqual([{ day: Math.floor(AT / DAY) * DAY, clean: 2, revoked: 0 }]);
    expect(calls).toHaveLength(1);
    expect(calls[0]?.params).toEqual([8453]);
  });

  it('serializes agent ids as strings', async () => {
    const { db } = fakeSql([row(CLIENT_A), row(CLIENT_B)]);

    const health = await createNetworkHealthStore(db).getHealth(8453);

    expect(health?.topAgents[0]?.tokenId).toBe('7');
    expect(health?.topAgents[0]?.agentName).toBe('Atlas');
  });

  it('serializes lookalike agent ids too', async () => {
    const { db } = fakeSql([
      row(CLIENT_A, { token_id: '7' }),
      row(CLIENT_B, { token_id: '7' }),
      row(CLIENT_A, { token_id: '8' }),
      row(CLIENT_B, { token_id: '8' }),
    ]);

    const health = await createNetworkHealthStore(db).getHealth(8453);

    expect(health?.lookalikes[0]?.agents.map((agent) => agent.tokenId)).toEqual(['7', '8']);
  });

  it('keeps the optional row fields it has', async () => {
    const { db } = fakeSql([
      row(CLIENT_A, {
        tag2: 'quality',
        agent_image_url: 'https://example.test/atlas.png',
        agent_uri: 'https://example.test/atlas.json',
        owner: '0x1111111111111111111111111111111111111111',
        agent_wallet: '0x4444444444444444444444444444444444444444',
      }),
    ]);

    const health = await createNetworkHealthStore(db).getHealth(8453);

    expect(health?.rows).toBe(1);
    expect(health?.topAgents[0]).toMatchObject({
      agentImageUrl: 'https://example.test/atlas.png',
      agentUri: 'https://example.test/atlas.json',
    });
  });

  it('serves a repeat read from the cache', async () => {
    const { db, calls } = fakeSql([row(CLIENT_A)]);
    const store = createNetworkHealthStore(db);

    await store.getHealth(8453);
    await store.getHealth(8453);

    expect(calls).toHaveLength(1);
  });

  it('shares one whole-chain compute across concurrent reads', async () => {
    const { db, calls } = fakeSql([row(CLIENT_A)]);
    const store = createNetworkHealthStore(db);

    const [first, second] = await Promise.all([store.getHealth(8453), store.getHealth(8453)]);

    expect(calls).toHaveLength(1);
    expect(second).toBe(first);
  });

  it('returns null for a chain outside the catalog without querying', async () => {
    const { db, calls } = fakeSql([row(CLIENT_A)]);

    await expect(createNetworkHealthStore(db).getHealth(999_999)).resolves.toBeNull();
    expect(calls).toHaveLength(0);
  });
});
