import { afterEach, expect, test, vi } from 'vitest';
import handler, { config, createVercelApp } from './index';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test('exports a Node.js handler for the Vercel function', () => {
  expect(config).toEqual({ runtime: 'nodejs' });
  expect(handler).toBeTypeOf('function');
});

test('serves the local app when no API origin is configured', async () => {
  const app = createVercelApp(async () => null);
  const response = await app.request('/api/agents?pageSize=abc');

  expect(response.status).toBe(400);
});

test('keeps probe and fetch-json on Vercel', async () => {
  const readOrigin = vi.fn(async () => 'https://origin.example.test');
  const app = createVercelApp(readOrigin);
  const response = await app.request('/api/probe?url=');

  expect(response.status).toBe(400);
  expect(readOrigin).not.toHaveBeenCalled();
});

test('serves the local app when reading the origin fails', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);

  const app = createVercelApp(async () => {
    throw new Error('global config down');
  });

  const response = await app.request('/api/agents?pageSize=abc');

  expect(response.status).toBe(400);
});

test('proxies API calls to the configured origin', async () => {
  const fetchMock = vi.fn(
    async () =>
      new Response('{"ok":true}', {
        status: 200,
        headers: { 'cache-control': 'public, s-maxage=120' },
      })
  );

  vi.stubGlobal('fetch', fetchMock);

  const app = createVercelApp(async () => 'https://origin.example.test');
  const response = await app.request('https://repuscan.site/api/networks');

  expect(response.status).toBe(200);
  expect(response.headers.get('cache-control')).toBe('public, s-maxage=120');
  expect(await response.text()).toBe('{"ok":true}');
  expect(fetchMock).toHaveBeenCalledOnce();
});

test('returns 502 when the API origin cannot be reached', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => {
      throw new Error('origin down');
    })
  );

  const app = createVercelApp(async () => 'https://origin.example.test');
  const response = await app.request('/api/networks');

  expect(response.status).toBe(502);
  expect(await response.json()).toEqual({ error: 'API origin unavailable' });
});
