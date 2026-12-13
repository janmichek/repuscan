import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { findChainBySlug, type ReviewerProfile } from '../../../shared/lib/explorer';
import { renderWithRouter } from '../../../../test/renderWithRouter';
import { ReviewerAgentsTable } from './ReviewerAgentsTable';

function requireChain(slug: string) {
  const found = findChainBySlug(slug);

  if (!found) throw new Error(`the catalog is missing ${slug}`);

  return found;
}

const chain = requireChain('base');

const agents: ReviewerProfile['perAgent'] = [
  {
    tokenId: 1436n,
    chainId: chain.chainId,
    agentName: 'Atlas Broker',
    rows: 4,
    average: 70,
    ratingAverage: 72,
    revoked: 1,
  },
  {
    tokenId: 1598n,
    chainId: chain.chainId,
    rows: 2,
    average: 60,
    ratingAverage: null,
    revoked: 0,
  },
];

describe('ReviewerAgentsTable', () => {
  it('shows an identicon for every agent it rated', async () => {
    const { container } = await renderWithRouter(
      <ReviewerAgentsTable agents={agents} slug={chain.slug} />
    );

    expect(screen.getByText('Atlas Broker')).toBeTruthy();
    expect(container.querySelectorAll('tr.row-link .avatar')).toHaveLength(agents.length);
  });
});
