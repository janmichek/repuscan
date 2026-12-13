import { CHAIN_CATALOG } from '../../shared/chains';
import { SITE_ORIGIN } from './origin';

/** Pages every deployment has, independent of what the index contains. */
const STATIC_PAGES = [
  '/agents/all',
  '/owners/all',
  '/reviewers/all',
  '/feedbacks/all',
  '/docs',
  '/starred',
];

/**
 * Agent detail pages are not listed: the index holds hundreds of thousands of
 * them and a sitemap that tries to enumerate them would be stale on arrival.
 * The roster API is the discovery path for those rows.
 */
function chainPages(): string[] {
  return CHAIN_CATALOG.flatMap((chain) => [`/agents/${chain.slug}`, `/network/${chain.slug}`]);
}

export function sitemapXml(origin = SITE_ORIGIN): string {
  const entries = [...STATIC_PAGES, ...chainPages()].map(
    (path) => `  <url><loc>${origin}${path}</loc></url>`
  );

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');
}
