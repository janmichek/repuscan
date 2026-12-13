import openApiDocument from '../../shared/openapi.json';
import { llmsTxt } from './llms';
import { llmsFullTxt } from './llmsFull';
import { SITE_ORIGIN } from './origin';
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
  { path: '/llms.txt', contentType: PLAIN, cacheControl: DAY, body: llmsTxt() },
  { path: '/llms-full.txt', contentType: PLAIN, cacheControl: DAY, body: llmsFullTxt() },
  {
    path: '/sitemap.xml',
    contentType: 'application/xml; charset=utf-8',
    cacheControl: DAY,
    body: sitemapXml(),
  },
  {
    path: '/openapi.json',
    contentType: 'application/json; charset=utf-8',
    cacheControl: DAY,
    body: `${JSON.stringify(openApiDocument, null, 2)}\n`,
  },
];

/** Absolute links that let a client discover the contract from any API response. */
export function discoveryLinkHeader(origin = SITE_ORIGIN): string {
  return [
    `<${origin}/openapi.json>; rel="service-desc"`,
    `<${origin}/docs>; rel="help"`,
    `<${origin}/api/reputation/spec>; rel="describedby"`,
  ].join(', ');
}
