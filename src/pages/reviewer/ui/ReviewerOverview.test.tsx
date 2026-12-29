import { cleanup, render, screen } from '@testing-library/react';
import type { Address } from 'viem';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildReviewerProfile,
  findChainBySlug,
  type ChainInfo,
  type FeedbackEvent,
} from '../../../shared/lib/explorer';
import { ReviewerOverview } from './ReviewerOverview';

afterEach(cleanup);

const chain = requireChain('ethereum');
const address: Address = '0x1111111111111111111111111111111111111111';
const since = 1_771_000_000;

function requireChain(slug: string): ChainInfo {
  const found = findChainBySlug(slug);

  if (!found) throw new Error(`the catalog is missing ${slug}`);

  return found;
}

function rows(): FeedbackEvent[] {
  return [80, 90].map((value, index) => ({
    tokenId: BigInt(index + 1),
    client: address,
    index,
    value,
    revoked: false,
    createdAt: since + index * 60,
  }));
}

function overview(overrides: Partial<Parameters<typeof ReviewerOverview>[0]> = {}) {
  const items = rows();

  return (
    <ReviewerOverview
      chain={chain}
      profile={buildReviewerProfile(address, items)}
      activity={[{ day: Math.floor(since / 86_400) * 86_400, count: items.length }]}
      wallet={null}
      walletLoading={false}
      loadingFeed={false}
      olderFailed={false}
      onRetry={vi.fn()}
      {...overrides}
    />
  );
}

describe('ReviewerOverview', () => {
  it('shows the summary and activity without a row-count footer', () => {
    render(overview());

    expect(screen.getByRole('heading', { name: 'Summary' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Activity' })).toBeTruthy();
    expect(screen.queryByText(/Based on/)).toBeNull();
  });

  it('says it is still reading older feedback while the walk runs', () => {
    render(overview({ loadingFeed: true }));

    expect(screen.getByText(/Reading older feedback…/)).toBeTruthy();
  });

  it('offers a retry when older feedback could not be read', () => {
    const onRetry = vi.fn();

    render(overview({ olderFailed: true, onRetry }));

    screen.getByRole('button', { name: 'Retry' }).click();
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
