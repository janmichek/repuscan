import { Hono, type Context } from 'hono';
import type { NetworkHealthStore } from '../db/networkHealthStore';
import type { NetworkStore } from '../db/networkStore';
import { chainIdOf } from './ids';

const CACHE_CONTROL = 'public, s-maxage=60, max-age=10, stale-while-revalidate=300';
const NO_STORE = 'no-store';

function chainIdOfPath(c: Context): number | Response {
  const chainId = chainIdOf(c.req.param('chainId'));

  if (chainId === null) {
    c.header('cache-control', NO_STORE);

    return c.json({ error: 'Invalid chain id' }, 400);
  }

  return chainId;
}

/** One chain's payload; absent → 404, a store failure → 503. */
async function serveChain<T>(
  c: Context,
  load: () => Promise<T | null>,
  log: string,
  unavailable: string
) {
  try {
    const result = await load();

    if (!result) {
      c.header('cache-control', NO_STORE);

      return c.json({ error: 'Unknown network' }, 404);
    }

    c.header('cache-control', CACHE_CONTROL);

    return c.json(result);
  } catch (error) {
    console.error(log, error);
    c.header('cache-control', NO_STORE);

    return c.json({ error: unavailable }, 503);
  }
}

export function createNetworksRoutes(store: NetworkStore, health: NetworkHealthStore): Hono {
  const routes = new Hono();

  routes.get('/networks', async (c) => {
    try {
      const networks = await store.listNetworks();
      c.header('cache-control', CACHE_CONTROL);

      return c.json(networks);
    } catch (error) {
      console.error('GET /networks failed', error);
      c.header('cache-control', NO_STORE);

      return c.json({ error: 'Networks are unavailable' }, 503);
    }
  });

  routes.get('/networks/:chainId/stats', async (c) => {
    const chainId = chainIdOfPath(c);

    if (chainId instanceof Response) return chainId;

    return serveChain(
      c,
      () => store.getNetworkStats(chainId),
      'GET /networks/:chainId/stats failed',
      'Networks are unavailable'
    );
  });

  routes.get('/networks/:chainId/health', async (c) => {
    const chainId = chainIdOfPath(c);

    if (chainId instanceof Response) return chainId;

    return serveChain(
      c,
      () => health.getHealth(chainId),
      'GET /networks/:chainId/health failed',
      'Network health is unavailable'
    );
  });

  return routes;
}
