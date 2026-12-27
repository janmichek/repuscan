import { afterEach, expect, test, vi } from 'vitest';
import { parseConnection, proxyToOrigin, readApiOrigin } from './proxy';

afterEach(() => {
  vi.unstubAllGlobals();
});

test('parses a Global Config connection string', () => {
  expect(parseConnection(undefined)).toBeNull();
  expect(parseConnection('not a url')).toBeNull();
  expect(parseConnection('https://global-config.vercel.com/ecfg_1')).toBeNull();
  expect(parseConnection('https://global-config.vercel.com/?token=t')).toBeNull();
  expect(parseConnection('https://global-config.vercel.com/ecfg_1?token=t')).toEqual({
    baseUrl: 'https://global-config.vercel.com',
    id: 'ecfg_1',
    token: 't',
  });
});

test('reads the API origin from Global Config', async () => {
  expect(await readApiOrigin(undefined)).toBeNull();

  const fetchMock = vi.fn(async () => Response.json('https://api.example.test'));

  vi.stubGlobal('fetch', fetchMock);

  expect(await readApiOrigin('https://global-config.vercel.com/ecfg_1?token=t')).toBe(
    'https://api.example.test'
  );
  expect(fetchMock).toHaveBeenCalledWith('https://global-config.vercel.com/ecfg_1/item/apiOrigin', {
    headers: { authorization: 'Bearer t' },
  });

  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(null, { status: 404 }))
  );
  expect(await readApiOrigin('https://global-config.vercel.com/ecfg_1?token=t')).toBeNull();

  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json(42))
  );
  expect(await readApiOrigin('https://global-config.vercel.com/ecfg_1?token=t')).toBeNull();

  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json(''))
  );
  expect(await readApiOrigin('https://global-config.vercel.com/ecfg_1?token=t')).toBeNull();
});

test('proxies a GET request and keeps the origin response', async () => {
  const fetchMock = vi.fn(
    async (_input: RequestInfo | URL, _init?: RequestInit) =>
      new Response('upstream', {
        status: 201,
        statusText: 'Created',
        headers: {
          'cache-control': 'public, s-maxage=120',
          'content-encoding': 'gzip',
          'content-length': '8',
          'x-upstream': 'yes',
        },
      })
  );

  vi.stubGlobal('fetch', fetchMock);

  const response = await proxyToOrigin(
    new Request('https://repuscan.site/api/agents?page=1', {
      headers: { host: 'repuscan.site', connection: 'keep-alive', accept: 'application/json' },
    }),
    'https://origin.example.test/'
  );

  expect(await response.text()).toBe('upstream');
  expect(response.status).toBe(201);
  expect(response.statusText).toBe('Created');
  expect(response.headers.get('cache-control')).toBe('public, s-maxage=120');
  expect(response.headers.get('x-upstream')).toBe('yes');
  expect(response.headers.get('content-encoding')).toBeNull();
  expect(response.headers.get('content-length')).toBeNull();

  const [url, init] = fetchMock.mock.calls[0] ?? [];
  const headers = new Headers(init?.headers);

  expect(url).toBe('https://origin.example.test/api/agents?page=1');
  expect(init?.method).toBe('GET');
  expect(init?.body).toBeUndefined();
  expect(headers.get('host')).toBeNull();
  expect(headers.get('connection')).toBeNull();
  expect(headers.get('accept')).toBe('application/json');
});

test('proxies request bodies for writes and handles HEAD', async () => {
  const fetchMock = vi.fn(
    async (_input: RequestInfo | URL, _init?: RequestInit) => new Response(null, { status: 204 })
  );

  vi.stubGlobal('fetch', fetchMock);

  const post = await proxyToOrigin(
    new Request('https://repuscan.site/api/stars/0x1', {
      method: 'PUT',
      body: '{"starred":true}',
      headers: { 'content-type': 'application/json', 'content-length': '16' },
    }),
    'https://origin.example.test'
  );

  expect(post.status).toBe(204);

  const putInit = fetchMock.mock.calls[0]?.[1];

  expect(putInit?.method).toBe('PUT');
  expect(await new Response(putInit?.body).text()).toBe('{"starred":true}');
  expect(new Headers(putInit?.headers).get('content-length')).toBeNull();
  expect(new Headers(putInit?.headers).get('content-type')).toBe('application/json');

  await proxyToOrigin(
    new Request('https://repuscan.site/api/networks', { method: 'HEAD' }),
    'https://origin.example.test'
  );

  const headInit = fetchMock.mock.calls[1]?.[1];

  expect(headInit?.method).toBe('HEAD');
  expect(headInit?.body).toBeUndefined();
});
