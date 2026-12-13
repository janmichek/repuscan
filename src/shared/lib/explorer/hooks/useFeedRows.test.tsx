import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import type { Address } from 'viem';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CHAINS } from '../chains';
import type { FeedbackEvent, FeedbackQuery } from '../data/types';
import { useFeedRows } from './useFeedRows';

const { listFeedback } = vi.hoisted(() => ({
  listFeedback: vi.fn<(query: FeedbackQuery) => Promise<{ items: FeedbackEvent[] }>>(),
}));

vi.mock('../data', () => ({
  sourceFor: vi.fn(async () => ({
    source: {
      kind: 'subgraph',
      supportsTextSearch: true,
      listFeedback,
    },
  })),
}));

vi.mock('./useNetworksStatus', () => ({
  useNetworksStatus: () => ({ isFetched: true, data: [] }),
}));

const chain = CHAINS[0]!;
const reviewerA = '0x1111111111111111111111111111111111111111' as Address;
const reviewerB = '0x2222222222222222222222222222222222222222' as Address;
const unfiltered = '0x9999999999999999999999999999999999999999' as Address;

function row(client: Address): FeedbackEvent {
  return { client, tokenId: 1n, index: 0, value: 90, revoked: false, createdAt: 100 };
}

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('useFeedRows live cache identity', () => {
  beforeEach(() => {
    listFeedback.mockReset();
    listFeedback.mockImplementation(async (query) => ({
      items: [row(query.client ?? unfiltered)],
    }));
  });

  it('reloads one chain when the reviewer address changes', async () => {
    const scope = { all: false, chains: [chain], key: `${chain.chainId}:reviewer-switch` };

    const { result, rerender } = renderHook(
      ({ address }: { address: Address }) =>
        useFeedRows(scope, { minRows: 1 }, { useIndex: false, query: { client: address } }),
      { wrapper, initialProps: { address: reviewerA } }
    );

    await waitFor(() => expect(result.current.rows[0]?.client).toBe(reviewerA.toLowerCase()));

    rerender({ address: reviewerB });

    await waitFor(() => expect(result.current.rows[0]?.client).toBe(reviewerB.toLowerCase()));
    expect(listFeedback).toHaveBeenCalledWith(expect.objectContaining({ client: reviewerB }));
  });

  it('does not serve a reviewer window from the unfiltered feed cache', async () => {
    const scope = { all: false, chains: [chain], key: `${chain.chainId}:shared-cache` };

    const plain = renderHook(() => useFeedRows(scope, { minRows: 1 }, { useIndex: false }), {
      wrapper,
    });

    await waitFor(() => expect(plain.result.current.rows[0]?.client).toBe(unfiltered));

    // The reviewer fetch stays pending: the filtered window must not start from
    // the unfiltered rows the chain cache already holds.
    listFeedback.mockImplementation(() => new Promise(() => undefined));

    const filtered = renderHook(
      () => useFeedRows(scope, { minRows: 1 }, { useIndex: false, query: { client: reviewerA } }),
      { wrapper }
    );

    await waitFor(() => expect(filtered.result.current.loading).toBe(true));
    expect(filtered.result.current.rows).toEqual([]);
    expect(listFeedback).toHaveBeenCalledWith(expect.objectContaining({ client: reviewerA }));
  });
});
