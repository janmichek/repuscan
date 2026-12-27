import { getRequestListener } from '@hono/node-server';
import { Hono } from 'hono';
import type { AgentPage } from '../shared/schemas';
import { createApp } from '../server/app';
import { createTtlCache } from '../server/cache';
import { proxyToOrigin, readApiOrigin } from './proxy';

// Preview and production deployments run the API as a Vercel Node.js Function.
// A warm instance keeps owned list pages for a minute; the CDN holds them longer.
export const config = { runtime: 'nodejs' };

/** Non-database helpers stay on Vercel so the VM egress quota is only spent on data. */
const LOCAL_PATHS = new Set(['/api/probe', '/api/fetch-json']);

export function createVercelApp(readOrigin: () => Promise<string | null> = readApiOrigin): Hono {
  const app = new Hono();

  app.use('/api/*', async (c, next) => {
    if (LOCAL_PATHS.has(new URL(c.req.url).pathname)) return next();

    let origin: string | null = null;

    try {
      origin = await readOrigin();
    } catch (error) {
      console.error('Reading API origin failed', error);
    }

    if (!origin) return next();

    try {
      return await proxyToOrigin(c.req.raw, origin);
    } catch (error) {
      console.error('API proxy failed', error);

      return c.json({ error: 'API origin unavailable' }, 502);
    }
  });

  app.route(
    '/',
    createApp({
      agentCache: createTtlCache<AgentPage>(60_000, 500, Date.now),
    })
  );

  return app;
}

export default getRequestListener(createVercelApp().fetch);
