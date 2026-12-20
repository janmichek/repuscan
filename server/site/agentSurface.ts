import { robotsTxt } from './robots';
import { sitemapXml } from './sitemap';

/** One static document served both by the Bun server and by the Vercel build. */
type SiteFile = {
  readonly path: string;
  readonly contentType: string;
  readonly cacheControl: string;
  readonly body: string;
};

const PLAIN = 'text/plain; charset=utf-8';
const DAY = 'public, max-age=3600, s-maxage=86400';

/**
 * The machine-readable surface the SPA cannot provide: these paths used to fall
 * through to `index.html`, so crawlers read an HTML shell as `robots.txt`.
 * `scripts/build-vercel.ts` writes the same bodies as static files, keeping the
 * Vercel CDN and the Bun server on one source of truth.
 */
export const SITE_FILES: readonly SiteFile[] = [
  { path: '/robots.txt', contentType: PLAIN, cacheControl: DAY, body: robotsTxt() },
  {
    path: '/sitemap.xml',
    contentType: 'application/xml; charset=utf-8',
    cacheControl: DAY,
    body: sitemapXml(),
  },
];
