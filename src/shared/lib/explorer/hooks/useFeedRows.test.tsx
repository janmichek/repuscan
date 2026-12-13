import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import type { Address } from 'viem';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CHAINS } from '../chains';
import type { FeedbackEvent, FeedbackQuery } from '../data/types';
import { useFeedRows } from './useFeedRows';

const { listFeedback, fetchFeedbacks, networks } = vi.hoisted(() => ({
  listFeedback: vi.fn<(query: FeedbackQuery) => Promise<{ items: FeedbackEvent[] }>>(),
  fetchFeedbacks:
    vi.fn<(query: { page?: number }) => Promise<{ items: FeedbackEvent[]; hasMore: boolean }>>(),
  networks: { data: [] as unknown[] },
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

vi.mock('../../../api', () => ({ fetchFeedbacks }));

vi.mock('./useNetworksStatus', () => ({
  useNetworksStatus: () => ({ isFetched: true, data: networks.data }),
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

describe('useFeedRows exhaust', () => {
  beforeEach(() => {
    listFeedback.mockReset();
  });

  it('reads every older page without a manual click', async () => {
    listFeedback.mockImplementation(async ({ cursor }) =>
      cursor
        ? { items: [{ ...row(reviewerA), index: 1 }] }
        : { items: [{ ...row(reviewerA), index: 0 }], cursor: '1' }
    );

    const scope = { all: false, chains: [chain], key: `${chain.chainId}:exhaust-all` };

    const { result } = renderHook(
      () => useFeedRows(scope, { minRows: 1 }, { useIndex: false, exhaust: true }),
      { wrapper }
    );

    await waitFor(() => expect(result.current.rows).toHaveLength(2));
    await waitFor(() => expect(result.current.hasMore).toBe(false));
    expect(result.current.rows.map((item) => item.index)).toEqual([0, 1]);
    expect(listFeedback).toHaveBeenCalledTimes(2);
  });

  it('stops walking when an older page fails', async () => {
    listFeedback.mockImplementation(async ({ cursor }) => {
      if (cursor) throw new Error('rpc down');

      return { items: [{ ...row(reviewerA), index: 0 }], cursor: '1' };
    });

    const scope = { all: false, chains: [chain], key: `${chain.chainId}:exhaust-fail` };

    const { result } = renderHook(
      () => useFeedRows(scope, { minRows: 1 }, { useIndex: false, exhaust: true }),
      { wrapper }
    );

    await waitFor(() => expect(result.current.failed).toHaveLength(1));

    const calls = listFeedback.mock.calls.length;

    // The failed cursor stays in the window, but the walk must not spin on it.
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(listFeedback).toHaveBeenCalledTimes(calls);
    expect(result.current.rows).toHaveLength(1);
    expect(result.current.hasMore).toBe(true);
  });
});

describe('useFeedRows exhaust on the index', () => {
  const indexed = {
    code: 'BASE',
    name: 'Base',
    shortName: 'Base',
    slug: 'base',
    symbol: 'B',
    color: 'blue',
    chainId: chain.chainId,
    testnet: false,
    lastIndexedBlock: 10_000,
    syncStatus: 'ok',
    syncedAt: Math.floor(Date.now() / 1000),
    headBlock: 10_000,
    lagBlocks: 0,
    indexed: true,
  };

  beforeEach(() => {
    fetchFeedbacks.mockReset();
    networks.data = [indexed];

    listFeedback.mockReset();
  });

  afterEach(() => {
    networks.data = [];
  });

  it('reads every index page without a manual click', async () => {
    fetchFeedbacks.mockImplementation(async ({ page }) =>
      page
        ? { items: [{ ...row(reviewerB), tokenId: 2n }], hasMore: false }
        : { items: [row(reviewerA)], hasMore: true }
    );

    const scope = { all: false, chains: [chain], key: `${chain.chainId}:index-exhaust` };

    const { result } = renderHook(() => useFeedRows(scope, { minRows: 1 }, { exhaust: true }), {
      wrapper,
    });

    await waitFor(() => expect(result.current.rows).toHaveLength(2));
    await waitFor(() => expect(result.current.hasMore).toBe(false));
    expect(fetchFeedbacks.mock.calls.map(([query]) => query.page)).toEqual([0, 1]);
    expect(result.current.olderFailed).toBe(false);
  });

  it('stops the index walk when an older page fails', async () => {
    fetchFeedbacks.mockImplementation(async ({ page }) => {
      if (page) throw new Error('index down');

      return { items: [row(reviewerA)], hasMore: true };
    });

    const scope = { all: false, chains: [chain], key: `${chain.chainId}:index-fail` };

    const { result } = renderHook(() => useFeedRows(scope, { minRows: 1 }, { exhaust: true }), {
      wrapper,
    });

    await waitFor(() => expect(result.current.olderFailed).toBe(true));
    expect(result.current.rows).toHaveLength(1);
    expect(result.current.hasMore).toBe(true);

    const calls = fetchFeedbacks.mock.calls.length;

    // The failed page stays available for a retry, but the walk must not spin.
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(fetchFeedbacks).toHaveBeenCalledTimes(calls);
  });
});
