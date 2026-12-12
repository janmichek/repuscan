import { describe, expect, it } from 'vitest';
import type { Address } from 'viem';
import { reviewerDirectory } from './directory';
import type { FeedbackEvent } from './types';

const A: Address = '0x00000000000000000000000000000000000000a1';
const B: Address = '0x00000000000000000000000000000000000000b2';

function row(client: Address, value: number, tokenId = 1n): FeedbackEvent {
  return { client, value, revoked: false, tokenId };
}

describe('reviewerDirectory', () => {
  it('groups rows by reviewer and builds each profile', () => {
    const list = reviewerDirectory([row(A, 80, 1n), row(B, 100, 1n), row(A, 90, 2n)]);
    expect(list.map((r) => [r.address, r.rows, r.agents])).toEqual([
      [A, 2, 2],
      [B, 1, 1],
    ]);
    expect(list[0]!.average).toBe(85);
  });

  it('counts an agent per chain, since token IDs repeat across networks', () => {
    const rows = [
      { ...row(A, 80, 1n), chainId: 1 },
      { ...row(A, 90, 1n), chainId: 8453 },
    ];
    const [profile] = reviewerDirectory(rows);
    expect(profile!.agents).toBe(2);
    expect(profile!.chainIds).toEqual([1, 8453]);
  });

  it('merges reviewers that differ only in address case', () => {
    const upper = A.toUpperCase().replace('0X', '0x') as Address;
    const list = reviewerDirectory([row(A, 80), { ...row(upper, 100), tokenId: 2n }]);
    expect(list).toHaveLength(1);
    expect(list[0]!.rows).toBe(2);
  });

  it('returns nothing for an empty window', () => {
    expect(reviewerDirectory([])).toEqual([]);
  });
});
