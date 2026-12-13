import { describe, expect, test } from 'vitest';
import { CHAIN_CATALOG } from '../../shared/chains';
import { discoveryLinkHeader, SITE_FILES } from './agentSurface';
import { llmsTxt } from './llms';
import { llmsFullTxt } from './llmsFull';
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
    expect(body).toContain(`${SITE_ORIGIN}/llms.txt`);
  });
});

describe('llmsTxt', () => {
  test('names the documents an agent should read first', () => {
    const body = llmsTxt(ORIGIN);

    expect(body.startsWith('# repuscan')).toBe(true);
    expect(body).toContain(`[OpenAPI 3.1 document](${ORIGIN}/openapi.json)`);
    expect(body).toContain(`[rep-1.0 specification](${ORIGIN}/api/reputation/spec)`);
    expect(body).toContain(`[Full agent guide](${ORIGIN}/llms-full.txt)`);
  });

  test('lists the read endpoints and the paging cap', () => {
    const body = llmsTxt();

    expect(body).toContain(`${SITE_ORIGIN}/api/agents`);
    expect(body).toContain('pageSize');
    expect(body).toContain('unrated');
  });
});

describe('llmsFullTxt', () => {
  test('documents the agent query parameters and the score fields', () => {
    const body = llmsFullTxt(ORIGIN);

    expect(body).toContain(`Base URL: ${ORIGIN}`);

    for (const field of ['ciLow', 'ciHigh', 'confidence', 'rawAverage', 'ratedRows']) {
      expect(body).toContain(field);
    }

    for (const param of ['ratedOnly', 'tokenId', 'hasMore']) {
      expect(body).toContain(param);
    }
  });

  test('documents errors, caching and politeness', () => {
    const body = llmsFullTxt();

    expect(body).toContain('"error": "Agent not indexed"');
    expect(body).toContain('cache-control');
    expect(body).toContain('No rate limit is enforced');
    expect(body).toContain('`pageSize=100`');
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
  test('has one entry per machine-readable path', () => {
    const paths = SITE_FILES.map((file) => file.path);

    expect(paths).toEqual([
      '/robots.txt',
      '/llms.txt',
      '/llms-full.txt',
      '/sitemap.xml',
      '/openapi.json',
    ]);
  });

  test('every body is non-empty and has a declared type', () => {
    for (const file of SITE_FILES) {
      expect(file.body.length).toBeGreaterThan(0);
      expect(file.contentType).toMatch(/^(text\/plain|application\/(json|xml))/);
      expect(file.cacheControl).toContain('s-maxage');
    }
  });
});

describe('discoveryLinkHeader', () => {
  test('names the contract, the docs and the formula', () => {
    const header = discoveryLinkHeader(ORIGIN);

    expect(header).toContain(`<${ORIGIN}/openapi.json>; rel="service-desc"`);
    expect(header).toContain(`<${ORIGIN}/docs>; rel="help"`);
    expect(header).toContain(`<${ORIGIN}/api/reputation/spec>; rel="describedby"`);
  });
});
