import { describe, expect, it } from 'vitest';
import { chainFromRow, type Row } from './chainRows/row';
import { CHAIN_CATALOG, catalogChain, catalogChainsOfEnv } from './chains';
import { identityEventAbi, erc8004EventAbi, reputationEventAbi } from './erc8004Abi';
import { viemChainFor } from './viemChains';

const KEPT_SLUGS = [
  'ethereum',
  'polygon',
  'bsc',
  'base',
  'monad',
  'arbitrum',
  'optimism',
  'mantle',
  'sepolia',
  'base-sepolia',
  'arbitrum-sepolia',
  'mantle-sepolia',
].toSorted();

describe('chain catalog', () => {
  it('lists every supported chain once', () => {
    expect(CHAIN_CATALOG).toHaveLength(12);
    expect(new Set(CHAIN_CATALOG.map((chain) => chain.chainId)).size).toBe(12);
    expect(new Set(CHAIN_CATALOG.map((chain) => chain.slug)).size).toBe(12);
  });

  it('contains only the kept networks', () => {
    expect(CHAIN_CATALOG.map((chain) => chain.slug).toSorted()).toEqual(KEPT_SLUGS);
    expect(CHAIN_CATALOG.map((chain) => chain.chainId).toSorted((a, b) => a - b)).toEqual([
      1, 10, 56, 137, 143, 5000, 5003, 8453, 42161, 84532, 421614, 11155111,
    ]);
  });

  it('maps the optional scan RPC onto the chain record', () => {
    const row = [
      1,
      'ETH',
      'Ethereum',
      'Ethereum',
      'ethereum',
      'Ξ',
      'teal',
      'https://etherscan.io',
      'https://ethereum-rpc.publicnode.com',
      0n,
      1_000n,
      12,
      undefined,
      undefined,
      'https://scan.example',
    ] satisfies Row;

    expect(chainFromRow(row, false).defaultScanRpcUrl).toBe('https://scan.example');
  });

  it('maps every catalog chain onto a viem chain', () => {
    expect(CHAIN_CATALOG.every((chain) => viemChainFor(chain.chainId).id === chain.chainId)).toBe(
      true
    );
  });

  it('uses the chain-family registry addresses', () => {
    const mainnet = CHAIN_CATALOG.filter((chain) => !chain.testnet);
    const testnet = CHAIN_CATALOG.filter((chain) => chain.testnet);
    expect(new Set(mainnet.map((chain) => chain.identity))).toEqual(
      new Set(['0x8004A169FB4a3325136EB29fA0ceB6D2e539a432'])
    );
    expect(new Set(testnet.map((chain) => chain.reputation))).toEqual(
      new Set(['0x8004B663056A597Dffe9eCcC1965A193B7388713'])
    );
  });

  it('gives a logs endpoint a range at least as wide as the default one', () => {
    for (const chain of CHAIN_CATALOG) {
      if (!chain.defaultLogsRpcUrl) continue;

      expect(chain.logsLogRange ?? chain.logRange).toBeGreaterThanOrEqual(chain.logRange);
    }

    expect(catalogChain(11_155_111)?.defaultLogsRpcUrl).toBe(
      'https://gateway.tenderly.co/public/sepolia'
    );
  });

  it('looks chains up by id and environment', () => {
    expect(catalogChain(8453)?.slug).toBe('base');
    expect(catalogChain(999_999)).toBeUndefined();
    expect(catalogChainsOfEnv(false).every((chain) => !chain.testnet)).toBe(true);
    expect(catalogChainsOfEnv(true).every((chain) => chain.testnet)).toBe(true);
  });

  it('maps every catalog id onto a viem chain', () => {
    expect(viemChainFor(8453).id).toBe(8453);
    expect(() => viemChainFor(999_999)).toThrow('No viem chain');
  });

  it('keeps the registry ABIs addressable by name', () => {
    expect(identityEventAbi.map((event) => event.name)).toEqual([
      'Transfer',
      'Registered',
      'URIUpdated',
      'MetadataSet',
    ]);
    expect(reputationEventAbi.map((event) => event.name)).toEqual([
      'NewFeedback',
      'FeedbackRevoked',
      'ResponseAppended',
    ]);
    expect(erc8004EventAbi).toHaveLength(7);
  });
});
