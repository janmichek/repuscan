import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { CHAINS } from '../chains';
import { useReviewers } from './useReviewers';

const chain = CHAINS[0]!;
const scope = { all: false, chains: [chain], key: String(chain.chainId) };

function network(overrides: Record<string, unknown> = {}) {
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
    ...overrides,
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

describe('useReviewers', () => {
  it('reports a failed index request as a failure, not as an absent index', async () => {
    const spy = stub({
      'GET /api/networks': () => Response.json([network()]),
      'GET /api/reviewers': () =>
        Response.json({ error: 'Reviewers are unavailable' }, { status: 503 }),
    });

    const { result } = renderHook(() => useReviewers(scope, 0), { wrapper });

    await waitFor(() => expect(result.current.indexError).toBeDefined());

    expect(result.current.indexError).toContain('503');
    expect(result.current.sampled).toBe(true);
    expect(
      spy.mock.calls.some(([request]) => new URL(request.url).pathname === '/api/reviewers')
    ).toBe(true);
  });

  it('does not ask for the index when the scope has no indexed rows', async () => {
    const spy = stub({
      'GET /api/networks': () =>
        Response.json([network({ lastIndexedBlock: null, indexed: false })]),
    });

    const { result } = renderHook(() => useReviewers(scope, 0), { wrapper });

    await waitFor(() => expect(result.current.sampled).toBe(true));

    expect(result.current.indexError).toBeUndefined();
    expect(
      spy.mock.calls.some(([request]) => new URL(request.url).pathname === '/api/reviewers')
    ).toBe(false);
  });
});
