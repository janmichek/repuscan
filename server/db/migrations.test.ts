import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { CHAIN_CATALOG } from '../../shared/chains';
import type { QueryParam, Sql } from './client';
import { applyMigrations, loadMigrations, migrateFromDisk, type Migration } from './migrations';

const tempDirs: string[] = [];

/** Every `IN (...)` list in the prune/guard SQL: both `NOT IN` and `CHECK`. */
const IN_LIST = /\b(?:NOT\s+)?IN\s*\(([\d,\s]+)\)/g;
const CHECK_LIST = /\bCHECK\s*\(chain_id\s+IN\s*\(([\d,\s]+)\)/g;

function idsFrom(sql: string, pattern: RegExp): number[][] {
  return [...sql.matchAll(pattern)].map((match) =>
    (match[1] ?? '')
      .split(',')
      .map((part) => Number(part.trim()))
      .filter((id) => Number.isInteger(id))
  );
}

function chainIdsFrom(sql: string): number[][] {
  return idsFrom(sql, IN_LIST);
}

function checkIdsFrom(sql: string): number[][] {
  return idsFrom(sql, CHECK_LIST);
}

function sortedIds(ids: readonly number[]): number[] {
  return [...ids].toSorted((left, right) => left - right);
}

afterEach(async () => {
  await Promise.all(tempDirs.map((dir) => rm(dir, { recursive: true, force: true })));
  tempDirs.length = 0;
});

async function tempMigrations(files: Record<string, string>): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'repuscan-migrations-'));
  tempDirs.push(dir);
  await Promise.all(
    Object.entries(files).map(([name, sql]) => writeFile(join(dir, name), sql, 'utf8'))
  );

  return dir;
}

type FakeState = {
  applied: string[];
  queries: { query: string; params: readonly QueryParam[] }[];
  transactions: number;
  failInsert?: boolean;
};

function fakeSql(state: FakeState): Sql {
  async function run(query: string, params: readonly QueryParam[] = []) {
    state.queries.push({ query, params });

    if (query.startsWith('INSERT INTO schema_migrations')) {
      const version = params.at(0);

      if (state.failInsert) throw new Error('insert failed');

      if (version !== undefined) state.applied.push(String(version));
    }

    if (query.startsWith('SELECT version')) {
      return state.applied.map((version) => ({ version }));
    }

    return [];
  }

  const db: Sql = {
    query: run,
    async transaction<T>(callback: (inner: Sql) => Promise<T>) {
      state.transactions++;

      return callback(db);
    },
    async close() {},
  };

  return db;
}

describe('loadMigrations', () => {
  it('reads the shipped migrations', async () => {
    const migrations = await loadMigrations();
    expect(migrations[0]?.version).toBe('0001_initial.sql');
    expect(migrations[0]?.sql).toContain('CREATE TABLE IF NOT EXISTS agents');
    expect(migrations.some((migration) => migration.version === '0002_list_indexes.sql')).toBe(
      true
    );
  });

  it('sorts by version and ignores non-SQL files', async () => {
    const dir = await tempMigrations({
      '0002_second.sql': 'SELECT 2;',
      '0001_first.sql': 'SELECT 1;',
      'README.md': '# not a migration',
      '._0001_first.sql': 'not a migration',
    });

    const migrations = await loadMigrations(dir);
    expect(migrations.map((migration) => migration.version)).toEqual([
      '0001_first.sql',
      '0002_second.sql',
    ]);
  });

  it('prunes exactly the chains outside the catalog and guards the same set', async () => {
    const migrations = await loadMigrations();

    const prune = migrations.find(
      (migration) => migration.version === '0004_prune_unsupported_chains.sql'
    );

    const guard = migrations.find(
      (migration) => migration.version === '0005_guard_kept_chains.sql'
    );

    expect(prune).toBeDefined();
    expect(guard).toBeDefined();

    if (!prune || !guard) return;

    const kept = sortedIds(CHAIN_CATALOG.map((chain) => chain.chainId));
    const lists = [...chainIdsFrom(prune.sql), ...chainIdsFrom(guard.sql)];
    const checks = checkIdsFrom(guard.sql);

    expect(prune.sql).toContain('NOT IN');
    expect(lists.length).toBeGreaterThan(0);
    expect(checks.length).toBeGreaterThan(0);

    for (const list of lists) {
      expect(sortedIds(list)).toEqual(kept);
    }

    for (const list of checks) {
      expect(sortedIds(list)).toEqual(kept);
    }

    expect(kept).not.toContain(42);
    expect(migrations.indexOf(prune)).toBeLessThan(migrations.indexOf(guard));
  });
});

describe('applyMigrations', () => {
  const migrations: Migration[] = [
    { version: '0001_first.sql', sql: 'CREATE TABLE a (id int);' },
    { version: '0002_second.sql', sql: 'CREATE TABLE b (id int);' },
  ];

  it('applies every pending migration inside a transaction', async () => {
    const state: FakeState = { applied: [], queries: [], transactions: 0 };
    const applied = await applyMigrations(fakeSql(state), migrations);

    expect(applied).toEqual(['0001_first.sql', '0002_second.sql']);
    expect(state.transactions).toBe(2);
    expect(
      state.queries.some((entry) => entry.query.startsWith('SELECT pg_advisory_xact_lock'))
    ).toBe(true);
    expect(state.queries.some((query) => query.query === migrations[0]?.sql)).toBe(true);
    expect(state.applied).toEqual(['0001_first.sql', '0002_second.sql']);
  });

  it('skips a migration another worker applied while waiting for the lock', async () => {
    const state: FakeState = { applied: [], queries: [], transactions: 0 };
    let selects = 0;

    const db: Sql = {
      async query(text: string, params: readonly QueryParam[] = []) {
        state.queries.push({ query: text, params });

        if (text.startsWith('SELECT version')) {
          selects += 1;

          return selects === 1 ? [] : [{ version: '0001_first.sql' }];
        }

        return [];
      },
      async transaction<T>(callback: (inner: Sql) => Promise<T>) {
        state.transactions += 1;

        return callback(db);
      },
      async close() {},
    };

    const first = migrations[0];

    if (!first) return;

    await expect(applyMigrations(db, [first])).resolves.toEqual([]);
    expect(state.transactions).toBe(1);
    expect(
      state.queries.some((entry) => entry.query.startsWith('SELECT pg_advisory_xact_lock'))
    ).toBe(true);
    expect(state.queries.some((entry) => entry.query === first.sql)).toBe(false);
  });

  it('is idempotent', async () => {
    const state: FakeState = { applied: ['0001_first.sql'], queries: [], transactions: 0 };
    const applied = await applyMigrations(fakeSql(state), migrations);

    expect(applied).toEqual(['0002_second.sql']);
    expect(state.transactions).toBe(1);
  });

  it('rolls back the bookkeeping row when a migration fails', async () => {
    const state: FakeState = { applied: [], queries: [], transactions: 0, failInsert: true };
    await expect(applyMigrations(fakeSql(state), migrations)).rejects.toThrow('insert failed');
    expect(state.applied).toEqual([]);
  });

  it('loads and applies the disk migrations', async () => {
    const dir = await tempMigrations({ '0001_only.sql': 'SELECT 1;' });
    const state: FakeState = { applied: [], queries: [], transactions: 0 };
    await expect(migrateFromDisk(fakeSql(state), dir)).resolves.toEqual(['0001_only.sql']);
  });
});
