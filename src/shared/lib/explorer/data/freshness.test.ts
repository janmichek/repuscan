import { describe, expect, it } from 'vitest';
import type { Network } from '@shared/schemas';
import {
  INDEX_FRESH_SECONDS,
  INDEX_MAX_LAG_BLOCKS,
  isChainIndexedFresh,
  scopeIndexState,
} from './freshness';

const NOW = 2_000_000;

function network(overrides: Partial<Network> = {}): Network {
  return {
    code: 'BASE',
    name: 'Base',
    shortName: 'Base',
    slug: 'base',
    symbol: 'B',
    color: 'blue',
    chainId: 8453,
    testnet: false,
    lastIndexedBlock: 10_000,
    syncStatus: 'ok',
    syncedAt: NOW - 60,
    headBlock: 10_100,
    lagBlocks: 100,
    indexed: true,
    ...overrides,
  };
}

describe('isChainIndexedFresh', () => {
  it('accepts a recently synced chain', () => {
    expect(isChainIndexedFresh(network(), NOW)).toBe(true);
    expect(isChainIndexedFresh(network({ lagBlocks: null }), NOW)).toBe(true);
  });

  it('rejects a missing, idle, stale, or lagging chain', () => {
    expect(isChainIndexedFresh(undefined, NOW)).toBe(false);
    expect(isChainIndexedFresh(network({ indexed: false }), NOW)).toBe(false);
    expect(isChainIndexedFresh(network({ syncStatus: 'error' }), NOW)).toBe(false);
    expect(isChainIndexedFresh(network({ lastIndexedBlock: null }), NOW)).toBe(false);
    expect(isChainIndexedFresh(network({ syncedAt: null }), NOW)).toBe(false);
    expect(isChainIndexedFresh(network({ syncedAt: NOW - INDEX_FRESH_SECONDS - 1 }), NOW)).toBe(
      false
    );
    expect(isChainIndexedFresh(network({ lagBlocks: INDEX_MAX_LAG_BLOCKS + 1 }), NOW)).toBe(false);
  });
});

describe('scopeIndexState', () => {
  it('keeps the index available when a chain is stale, and reports its age', () => {
    const stale = network({ syncedAt: NOW - INDEX_FRESH_SECONDS - 1 });

    expect(scopeIndexState([8453], [stale], NOW)).toEqual({
      available: true,
      fresh: false,
      staleSeconds: INDEX_FRESH_SECONDS + 1,
    });
  });

  it('counts the oldest available chain for the age and freshness', () => {
    const fresh = network({ syncedAt: NOW - 60 });
    const older = network({ chainId: 1, syncedAt: NOW - INDEX_FRESH_SECONDS - 100 });

    expect(scopeIndexState([8453, 1], [fresh, older], NOW)).toEqual({
      available: true,
      fresh: false,
      staleSeconds: INDEX_FRESH_SECONDS + 100,
    });
    expect(scopeIndexState([8453], [fresh, older], NOW)).toEqual({
      available: true,
      fresh: true,
      staleSeconds: 60,
    });
  });

  it('is unavailable without an indexed chain in scope', () => {
    expect(scopeIndexState([8453], undefined, NOW)).toEqual({
      available: false,
      fresh: false,
      staleSeconds: 0,
    });
    expect(scopeIndexState([8453], [network({ lastIndexedBlock: null })], NOW).available).toBe(
      false
    );
    expect(scopeIndexState([1], [network()], NOW).available).toBe(false);
  });
});
