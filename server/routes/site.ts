import { Hono } from 'hono';
import { SITE_FILES } from '../site/agentSurface';

/**
 * `robots.txt`, `llms.txt`, `llms-full.txt`, `sitemap.xml` and `openapi.json`.
 * They are registered before the SPA fallback, so the Bun server answers them
 * instead of returning `index.html`.
 */
export function createSiteRoutes(): Hono {
  const routes = new Hono();

  for (const file of SITE_FILES) {
    routes.get(file.path, (c) =>
      c.body(file.body, 200, {
        'content-type': file.contentType,
        'cache-control': file.cacheControl,
      })
    );
  }

  return routes;
}
