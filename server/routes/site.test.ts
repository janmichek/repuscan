import { describe, expect, test } from 'vitest';
import { createApp } from '../app';
import type { AgentStore } from '../db/agentStore';
import { SITE_FILES } from '../site/agentSurface';

const app = createApp();

/** A store with no agents, so the JSON path does not depend on DATABASE_URL. */
const emptyAgents: AgentStore = {
  listAgents: () => Promise.resolve({ items: [], total: 0, hasMore: false }),
  getAgentDetail: () => Promise.resolve(null),
  getAgentReputation: () => Promise.resolve(null),
};

/** A store that always fails, so the 503 path does not depend on DATABASE_URL. */
const unavailableAgents: AgentStore = {
  listAgents: () => Promise.reject(new Error('unavailable')),
  getAgentDetail: () => Promise.reject(new Error('unavailable')),
  getAgentReputation: () => Promise.reject(new Error('unavailable')),
};

describe('site documents', () => {
  for (const file of SITE_FILES) {
    test(`serves ${file.path} with its declared type instead of the SPA`, async () => {
      const response = await app.request(file.path);
      const body = await response.text();

      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toBe(file.contentType);
      expect(response.headers.get('cache-control')).toBe(file.cacheControl);
      expect(body).toBe(file.body);
    });
  }

  test('answers HEAD for a site document without a body', async () => {
    const response = await app.request('/robots.txt', { method: 'HEAD' });

    expect(response.status).toBe(200);
    expect(await response.text()).toBe('');
  });
});

describe('read CORS', () => {
  test('answers a preflight without the write methods', async () => {
    const response = await app.request('/api/agents', {
      method: 'OPTIONS',
      headers: { origin: 'https://example.test' },
    });

    expect(response.status).toBe(204);
    expect(response.headers.get('access-control-allow-origin')).toBe('*');
    expect(response.headers.get('access-control-allow-methods')).toBe('GET, HEAD, OPTIONS');
    expect(response.headers.get('access-control-allow-methods')).not.toContain('POST');
    expect(response.headers.get('access-control-expose-headers')).toBeNull();
    expect(response.headers.get('access-control-max-age')).toBe('86400');
  });

  test('adds CORS headers to a JSON response', async () => {
    const response = await createApp({ agentStore: emptyAgents }).request('/api/agents', {
      headers: { origin: 'https://example.test' },
    });

    expect(response.status).toBe(200);
    expect(response.headers.get('access-control-allow-origin')).toBe('*');
    expect(response.headers.get('link')).toBeNull();
  });

  test('keeps CORS headers when a store is unavailable', async () => {
    const failing = createApp({ agentStore: unavailableAgents });
    const response = await failing.request('/api/agents');

    expect(response.status).toBe(503);
    expect(response.headers.get('access-control-allow-origin')).toBe('*');
  });
});
