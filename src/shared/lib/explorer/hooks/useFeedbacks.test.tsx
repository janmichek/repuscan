import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { CHAINS } from '../chains';
import { useFeedbacks } from './useFeedbacks';

const chain = CHAINS[0]!;
const scope = { all: false, chains: [chain], key: String(chain.chainId) };

function network() {
  return {
    code: chain.code,
    name: chain.name,
    shortName: chain.shortName,
    slug: chain.slug,
    symbol: chain.symbol,
    color: chain.color,
    chainId: chain.chainId,
    testnet: chain.testnet,
    lastIndexedBlock: 10_000,
    syncStatus: 'ok',
    syncedAt: Math.floor(Date.now() / 1000) - 60,
    headBlock: 10_100,
    lagBlocks: 100,
    indexed: true,
  };
}

function stub(routes: Record<string, () => Response>) {
  const spy = vi.fn(async (request: Request) => {
    const route = `${request.method} ${new URL(request.url).pathname}`;
    const handler = routes[route];

    return handler ? handler() : new Response(null, { status: 404 });
  });

  vi.stubGlobal('fetch', spy);

  return spy;
}

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

const ROW = {
  chainId: chain.chainId,
  tokenId: '7',
  client: '0x2222222222222222222222222222222222222222',
  index: 0,
  value: 4,
  revoked: false,
  createdAt: 1_700_000_000,
};

describe('useFeedbacks', () => {
  it('asks the index for one page and takes the totals from the response', async () => {
    const spy = stub({
      'GET /api/networks': () => Response.json([network()]),
      'GET /api/feedbacks': () =>
        Response.json({ items: [ROW], hasMore: true, total: 60, agents: 12, reviewers: 9 }),
    });

    const { result } = renderHook(
      () => useFeedbacks(scope, { page: 1, pageSize: 25, sort: 'value', order: 'asc' }),
      { wrapper }
    );

    await waitFor(() => expect(result.current.loaded).toBe(true));

    expect(result.current.source).toBe('index');
    expect(result.current.total).toBe(60);
    expect(result.current.agents).toBe(12);
    expect(result.current.reviewers).toBe(9);

    const request = spy.mock.calls
      .map(([call]) => new URL(call.url))
      .find((url) => url.pathname === '/api/feedbacks');

    expect(request?.searchParams.get('page')).toBe('1');
    expect(request?.searchParams.get('pageSize')).toBe('25');
    expect(request?.searchParams.get('sort')).toBe('value');
    expect(request?.searchParams.get('order')).toBe('asc');
  });

  it('keeps a failed later page paged instead of falling back to the live sample', async () => {
    const spy = stub({
      'GET /api/networks': () => Response.json([network()]),
      'GET /api/feedbacks': () => Response.json({ error: 'unavailable' }, { status: 503 }),
    });

    const { result } = renderHook(() => useFeedbacks(scope, { page: 1, pageSize: 25 }), {
      wrapper,
    });

    await waitFor(() => expect(result.current.error).toBeDefined());

    expect(result.current.source).toBe('index');
    expect(result.current.error).toContain('Could not load this page of feedback');
    expect(result.current.loaded).toBe(false);
    expect(spy.mock.calls.some(([call]) => new URL(call.url).pathname === '/api/feedbacks')).toBe(
      true
    );
  });
});
