import { Hono } from 'hono';
import { reviewerProfileQuerySchema, reviewerQuerySchema } from '../../shared/schemas';
import type { ReviewerStore } from '../db/reviewerStore';

const CACHE_CONTROL = 'public, s-maxage=60, max-age=10, stale-while-revalidate=300';
const NO_STORE = 'no-store';
const ADDRESS = /^0x[0-9a-fA-F]{40}$/;

export function createReviewerRoutes(store: ReviewerStore): Hono {
  const routes = new Hono();

  routes.get('/reviewers', async (c) => {
    const query = reviewerQuerySchema.safeParse(c.req.query());

    if (!query.success) {
      c.header('cache-control', NO_STORE);

      return c.json({ error: 'Invalid reviewer query' }, 400);
    }

    try {
      const page = await store.listReviewers(query.data);
      c.header('cache-control', CACHE_CONTROL);

      return c.json(page);
    } catch (error) {
      console.error('GET /reviewers failed', error);
      c.header('cache-control', NO_STORE);

      return c.json({ error: 'Reviewers are unavailable' }, 503);
    }
  });

  routes.get('/reviewers/:address', async (c) => {
    const address = c.req.param('address');
    const query = reviewerProfileQuerySchema.safeParse(c.req.query());

    if (!ADDRESS.test(address) || !query.success) {
      c.header('cache-control', NO_STORE);

      return c.json({ error: 'Invalid reviewer query' }, 400);
    }

    try {
      const profile = await store.getReviewerProfile(address, query.data);
      c.header('cache-control', CACHE_CONTROL);

      return c.json(profile);
    } catch (error) {
      console.error('GET /reviewers/:address failed', error);
      c.header('cache-control', NO_STORE);

      return c.json({ error: 'Reviewers are unavailable' }, 503);
    }
  });

  return routes;
}
