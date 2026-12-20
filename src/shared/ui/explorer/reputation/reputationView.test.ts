import type { Address } from 'viem';
import { describe, expect, test } from 'vitest';
import type { AgentDetail } from '../../../lib/explorer';
import { buildReputationView } from './reputationView';

function address(seed: number): Address {
  return `0x${String(seed).repeat(40)}`;
}

const agent: AgentDetail = {
  chainId: 8453,
  tokenId: 1n,
  owner: address(1),
  agentURI: null,
  agentWallet: null,
  reputation: { count: 33, average: 90.9 },
  feedback: [
    { client: address(2), value: 4, tag1: 'starred', revoked: false },
    { client: address(3), value: 5, tag1: 'starred', revoked: false },
  ],
};

describe('buildReputationView', () => {
  test('keeps the raw on-chain hint concise', () => {
    const view = buildReputationView({
      agent,
      file: null,
      ownerAgentCount: null,
      tagScales: undefined,
      scan: { data: { total: 34.8, dimensions: [] }, loading: false },
    });

    const raw = view.tiles.find((tile) => tile.label === 'Raw on-chain');

    expect(raw?.hint).toMatch(/^n=33 · \+\d+\.\d+ gap · 8004scan 34\.80$/);
    expect(raw?.hint).not.toContain('vs filtered');
  });
});
