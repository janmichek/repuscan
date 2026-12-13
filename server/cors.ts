import type { Hono } from 'hono';

const ALLOWED_METHODS = 'GET, HEAD, OPTIONS';
const ALLOWED_REQUEST_HEADERS = 'Accept, Content-Type';
const PREFLIGHT_MAX_AGE = '86400';

/**
 * The read API is public, so an agent running inside a browser tab should be
 * able to call it from any origin. Writes (stars) need a Privy bearer token and
 * are deliberately left out of the allowed methods.
 */
export function allowReadCors(app: Hono): void {
  app.use('/api/*', async (c, next) => {
    c.header('access-control-allow-origin', '*');
    c.header('access-control-expose-headers', 'Link');

    if (c.req.method === 'OPTIONS') {
      c.header('access-control-allow-methods', ALLOWED_METHODS);
      c.header('access-control-allow-headers', ALLOWED_REQUEST_HEADERS);
      c.header('access-control-max-age', PREFLIGHT_MAX_AGE);

      return c.body(null, 204);
    }

    await next();

    return undefined;
  });
}
