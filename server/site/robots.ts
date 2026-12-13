import { SITE_ORIGIN } from './origin';

/**
 * The SPA used to answer `/robots.txt` with HTML, which crawlers read as "no
 * rules at all". The exploration pages are the product; the relay, probe and
 * wallet-signed star endpoints are not crawl targets, so they are disallowed.
 */
export function robotsTxt(origin = SITE_ORIGIN): string {
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/stars',
    'Disallow: /api/fetch-json',
    'Disallow: /api/probe',
    '',
    '# Agent-readable surface',
    `# Overview:  ${origin}/llms.txt`,
    `# Reference: ${origin}/openapi.json`,
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    '',
  ].join('\n');
}
