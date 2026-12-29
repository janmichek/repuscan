import { fireEvent, screen } from '@testing-library/react';
import type { Address } from 'viem';
import { describe, expect, it } from 'vitest';
import { findChainBySlug, type ChainInfo, type FeedbackEvent } from '../../../shared/lib/explorer';
import { renderWithRouter } from '../../../../test/renderWithRouter';
import { ReviewerFeedbackTable } from './ReviewerFeedbackTable';

function requireChain(slug: string): ChainInfo {
  const found = findChainBySlug(slug);

  if (!found) throw new Error(`the catalog is missing ${slug}`);

  return found;
}

const chain = requireChain('base');
const client: Address = '0x1111111111111111111111111111111111111111';

function rows(count: number): FeedbackEvent[] {
  return Array.from({ length: count }, (_, index) => ({
    tokenId: BigInt(index + 1),
    client,
    index,
    value: 80,
    revoked: false,
    createdAt: 1_771_000_000 + index,
    agentName: `Agent ${index + 1}`,
  }));
}

describe('ReviewerFeedbackTable', () => {
  it('pages through the full history instead of truncating it', async () => {
    await renderWithRouter(<ReviewerFeedbackTable items={rows(30)} chain={chain} />);

    expect(screen.getByText('1–25 of 30')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Open feedback for Agent 1' })).toBeTruthy();
    expect(document.querySelectorAll('tr.row-link .avatar').length).toBe(25);
    expect(screen.queryByRole('link', { name: 'Open feedback for Agent 30' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: '2' }));

    expect(screen.getByRole('link', { name: 'Open feedback for Agent 30' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Open feedback for Agent 1' })).toBeNull();
  });
});
