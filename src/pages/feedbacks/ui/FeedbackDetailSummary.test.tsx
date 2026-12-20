import { screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { findChainBySlug, type ChainInfo, type Feedback } from '../../../shared/lib/explorer';
import { renderWithRouter } from '../../../../test/renderWithRouter';
import { FeedbackDetailSummary } from './FeedbackDetailSummary';

function requireChain(slug: string): ChainInfo {
  const found = findChainBySlug(slug);

  if (!found) throw new Error(`the catalog is missing ${slug}`);

  return found;
}

const chain = requireChain('base');

const row: Feedback = {
  client: '0x1111111111111111111111111111111111111111',
  index: 7,
  value: 90,
  revoked: false,
  createdAt: 1_700_000_000,
  txHash: `0x${'ab'.repeat(32)}`,
};

describe('FeedbackDetailSummary', () => {
  test('links the agent name to its agent page', async () => {
    await renderWithRouter(
      <FeedbackDetailSummary
        slug="base"
        agentId="123"
        agentName="Atlas Broker"
        chain={chain}
        row={row}
      />
    );

    const link = screen.getByRole('link', { name: 'Atlas Broker ↗' });

    expect(link.getAttribute('href')).toBe('/agents/base/123');
  });

  test('links the reviewer address to its reviewer page', async () => {
    await renderWithRouter(
      <FeedbackDetailSummary
        slug="base"
        agentId="123"
        agentName="Atlas Broker"
        chain={chain}
        row={row}
      />
    );

    const link = screen.getByRole('link', { name: /0x1111/ });

    expect(link.getAttribute('href')).toBe(`/reviewers/base/${row.client}`);
  });
});
