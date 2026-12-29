import { describe, expect, test } from 'vitest';
import { ALL_NETWORKS, CHAINS, DEFAULT_CHAIN } from '../shared/lib/explorer';
import { activeSlug } from './layoutScope';

describe('activeSlug', () => {
  test('uses all-networks list slug on agents/all', () => {
    const scope = activeSlug('/agents/all', 'mainnet');

    expect(scope.slug).toBe(ALL_NETWORKS);
    expect(scope.listSlug).toBe(ALL_NETWORKS);
    expect(scope.unknown).toBe(false);
  });

  test('marks unknown network slugs', () => {
    const scope = activeSlug('/agents/not-a-chain', 'mainnet');

    expect(scope.unknown).toBe(true);
  });

  test('keeps a matching mainnet chain', () => {
    const main = CHAINS.find((chain) => !chain.testnet) ?? DEFAULT_CHAIN;
    const scope = activeSlug(`/agents/${main.slug}`, 'mainnet');

    expect(scope.active.slug).toBe(main.slug);
    expect(scope.chain?.slug).toBe(main.slug);
  });
});
