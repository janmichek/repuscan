import { fireEvent, screen } from '@testing-library/react';
import { getAddress, type Address } from 'viem';
import { describe, expect, it } from 'vitest';
import { findChainBySlug, type LookalikeGroup } from '../../../shared/lib/explorer';
import { renderWithRouter } from '../../../../test/renderWithRouter';
import { NetworkLookalikes } from './NetworkLookalikes';

const chain = findChainBySlug('base');

if (!chain) throw new Error('the catalog is missing base');

const reviewers: Address[] = Array.from({ length: 6 }, (_, index) =>
  getAddress(`0x${String(index + 1).padStart(40, '0')}`)
);

const group: LookalikeGroup = {
  agents: Array.from({ length: 12 }, (_, index) => ({
    tokenId: BigInt(index + 1),
    agentName: `Agent ${index + 1}`,
  })),
  reviewers,
  similarity: 0.4,
};

describe('NetworkLookalikes', () => {
  it('previews the agents and reviewers and expands the group on demand', async () => {
    const { container } = await renderWithRouter(
      <NetworkLookalikes groups={[group]} chain={chain} />
    );

    expect(screen.getByText('12 agents')).toBeTruthy();
    expect(container.querySelectorAll('.lookalike-agents a.lookalike-agent')).toHaveLength(8);
    expect(container.querySelectorAll('.lookalike-reviewers a')).toHaveLength(4);
    expect(screen.getByRole('button', { name: 'Show all 12' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Show the remaining 4 agents' }));

    expect(container.querySelectorAll('.lookalike-agents a.lookalike-agent')).toHaveLength(12);
    expect(container.querySelectorAll('.lookalike-reviewers a')).toHaveLength(6);
    expect(screen.getByRole('button', { name: 'Show fewer' })).toBeTruthy();
  });
});
