import { describe, expect, it } from 'vitest';
import type { QueryParam, Sql } from './client';
import { createStarStore } from './starStore';

type Call = { query: string; params: readonly QueryParam[] };

function fakeSql(handler: (query: string, params: readonly QueryParam[]) => object[]) {
  const calls: Call[] = [];

  const db: Sql = {
    async query(query, params = []) {
      calls.push({ query, params });

      return handler(query, params);
    },
    async transaction<T>(run: (tx: Sql) => Promise<T>) {
      return run(db);
    },
    async close() {},
  };

  return { db, calls };
}

const ADDRESS = '0xABCDEFABCDEFABCDEFABCDEFABCDEFABCDEFABCD';
const LOWER = ADDRESS.toLowerCase();
const OWNER = '0x1111111111111111111111111111111111111111';

const AGENT_ROW = {
  kind: 'agent',
  chain_id: '8453',
  id: '7',
  label: 'Atlas Broker',
  image: 'https://example.test/atlas.png',
};

const OWNER_ROW = {
  kind: 'owner',
  chain_id: 8453,
  id: OWNER,
  label: '',
  image: null,
};

describe('starStore', () => {
  it('lists a wallet in insertion order and parses numeric strings', async () => {
    const { db, calls } = fakeSql(() => [AGENT_ROW, OWNER_ROW]);
    const rows = await createStarStore(db).listStars(ADDRESS);

    expect(rows).toEqual([
      {
        kind: 'agent',
        chainId: 8453,
        id: '7',
        label: 'Atlas Broker',
        image: 'https://example.test/atlas.png',
      },
      { kind: 'owner', chainId: 8453, id: OWNER, label: '' },
    ]);
    expect(calls[0]?.query).toContain('FROM stars');
    expect(calls[0]?.query).toContain('ORDER BY created_at DESC');
    expect(calls[0]?.params).toEqual([LOWER]);
  });

  it('upserts a star with a lowercased address and returns the list', async () => {
    const { db, calls } = fakeSql((query) =>
      query.startsWith('INSERT INTO stars') ? [] : [AGENT_ROW]
    );

    const rows = await createStarStore(db).putStar(ADDRESS, {
      kind: 'agent',
      chainId: 8453,
      id: '7',
      label: 'Atlas Broker',
      image: 'https://example.test/atlas.png',
    });

    expect(rows[0]?.id).toBe('7');
    expect(calls[0]?.query).toContain('ON CONFLICT (address, kind, chain_id, id)');
    expect(calls[0]?.params).toEqual([
      LOWER,
      'agent',
      8453,
      '7',
      'Atlas Broker',
      'https://example.test/atlas.png',
    ]);
    expect(calls[1]?.query).toContain('FROM stars');
    expect(calls[1]?.params).toEqual([LOWER]);
  });

  it('stores a star without an image as null and lowercases address ids', async () => {
    const { db, calls } = fakeSql(() => [OWNER_ROW]);
    await createStarStore(db).putStar(ADDRESS, {
      kind: 'owner',
      chainId: 8453,
      id: OWNER.toUpperCase(),
      label: '',
    });

    expect(calls[0]?.params).toEqual([LOWER, 'owner', 8453, OWNER, '', null]);
  });

  it('deletes by the normalized key and returns what is left', async () => {
    const { db, calls } = fakeSql((query) =>
      query.startsWith('DELETE FROM stars') ? [] : [AGENT_ROW]
    );

    const rows = await createStarStore(db).removeStar(ADDRESS, {
      kind: 'agent',
      chainId: 8453,
      id: '7',
    });

    expect(rows).toHaveLength(1);
    expect(calls[0]?.query).toContain('DELETE FROM stars');
    expect(calls[0]?.params).toEqual([LOWER, 'agent', 8453, '7']);
  });
});
