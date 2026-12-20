import { describe, expect, test } from 'vitest';
import { CHAIN_CATALOG } from '../../shared/chains';
import { SITE_FILES } from './agentSurface';
import { SITE_ORIGIN } from './origin';
import { robotsTxt } from './robots';
import { sitemapXml } from './sitemap';

const ORIGIN = 'https://example.test';

describe('robotsTxt', () => {
  test('allows the explorer and points at the sitemap', () => {
    const body = robotsTxt(ORIGIN);

    expect(body).toContain('User-agent: *');
    expect(body).toContain('Allow: /');
    expect(body).toContain(`Sitemap: ${ORIGIN}/sitemap.xml`);
    expect(body.endsWith('\n')).toBe(true);
  });

  test('keeps crawlers out of the relay, probe and wallet write routes', () => {
    const body = robotsTxt();

    expect(body).toContain('Disallow: /api/fetch-json');
    expect(body).toContain('Disallow: /api/probe');
    expect(body).toContain('Disallow: /api/stars');
    expect(body).not.toContain('llms.txt');
    expect(body).not.toContain('openapi.json');
  });
});

describe('sitemapXml', () => {
  test('lists the static pages and one page pair per catalog chain', () => {
    const body = sitemapXml(ORIGIN);

    expect(body.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(body).toContain(`<loc>${ORIGIN}/docs</loc>`);
    expect(body).toContain(`<loc>${ORIGIN}/agents/all</loc>`);

    for (const chain of CHAIN_CATALOG) {
      expect(body).toContain(`<loc>${ORIGIN}/agents/${chain.slug}</loc>`);
      expect(body).toContain(`<loc>${ORIGIN}/network/${chain.slug}</loc>`);
    }

    expect(body.match(/<url>/g)).toHaveLength(6 + CHAIN_CATALOG.length * 2);
  });

  test('defaults to the production origin', () => {
    expect(sitemapXml()).toContain(`<loc>${SITE_ORIGIN}/agents/all</loc>`);
  });
});

describe('SITE_FILES', () => {
  test('only publishes robots and the sitemap', () => {
    const paths = SITE_FILES.map((file) => file.path);

    expect(paths).toEqual(['/robots.txt', '/sitemap.xml']);
  });

  test('every body is non-empty and has a declared type', () => {
    for (const file of SITE_FILES) {
      expect(file.body.length).toBeGreaterThan(0);
      expect(file.contentType).toMatch(/^(text\/plain|application\/(json|xml))/);
      expect(file.cacheControl).toContain('s-maxage');
    }
  });
});
