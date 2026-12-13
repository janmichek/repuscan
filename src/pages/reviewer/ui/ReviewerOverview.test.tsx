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
      feed={{ items, cursor: 'more', since }}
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
  it('dates the window while older rows are still out there', () => {
    render(overview());

    expect(screen.getByText(/Based on 2 rows since/)).toBeTruthy();
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('drops the window date once the history is exhausted', () => {
    render(overview({ feed: { items: rows(), since } }));

    expect(screen.getByText(/Based on 2 rows\./)).toBeTruthy();
    expect(screen.queryByText(/since/)).toBeNull();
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
