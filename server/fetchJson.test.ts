import { afterEach, describe, expect, test, vi } from 'vitest';
import { relayJson } from './fetchJson';

/** Every public name resolves to a public address so the tests never touch DNS. */
const PUBLIC = async () => ['93.184.216.34'];

const relay = (raw: string) => relayJson(raw, PUBLIC);

function jsonResponse(body: string): Response {
  return new Response(body, { status: 200, headers: { 'content-type': 'application/json' } });
}

function redirectResponse(location: string | null): Response {
  if (location === null) return new Response(null, { status: 302 });

  return new Response(null, { status: 302, headers: { location } });
}

function stubFetch(
  handler: (input: string | URL | Request, init?: RequestInit) => Promise<Response>
) {
  const mock = vi.fn(handler);
  vi.stubGlobal('fetch', mock);

  return mock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('relayJson', () => {
  test('rejects a malformed url', async () => {
    await expect(relay('not a url')).resolves.toMatchObject({ status: 400 });
  });

  test('rejects non-https and private hosts without fetching', async () => {
    const fetchMock = stubFetch(async () => jsonResponse('{}'));

    await expect(relay('http://example.com/a')).resolves.toMatchObject({ status: 400 });
    await expect(relay('https://localhost/a')).resolves.toMatchObject({ status: 400 });
    await expect(relay('https://127.0.0.1/a')).resolves.toMatchObject({ status: 400 });
    await expect(relay('https://10.1.2.3/a')).resolves.toMatchObject({ status: 400 });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test('reports an unreachable upstream', async () => {
    stubFetch(() => Promise.reject(new Error('offline')));
    await expect(relay('https://example.com/a.json')).resolves.toMatchObject({
      status: 502,
      body: 'Upstream unreachable',
    });
  });

  test('gives the whole redirect chain one deadline', async () => {
    const fetchMock = stubFetch(
      (_input, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () =>
            reject(new DOMException('The operation was aborted', 'TimeoutError'))
          );
        })
    );

    await expect(relayJson('https://example.com/slow', PUBLIC, 20)).resolves.toMatchObject({
      status: 504,
      body: 'Upstream timed out',
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  test('follows a redirect and returns JSON', async () => {
    const fetchMock = stubFetch(async () => jsonResponse('{"ok":true}'));
    fetchMock.mockResolvedValueOnce(redirectResponse('/next'));

    const result = await relay('https://example.com/start');

    expect(result).toMatchObject({ status: 200, body: '{"ok":true}' });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  test('stops a redirect with no location', async () => {
    stubFetch(async () => redirectResponse(null));
    await expect(relay('https://example.com/a')).resolves.toMatchObject({ status: 502 });
  });

  test('stops a redirect with a malformed location', async () => {
    stubFetch(async () => redirectResponse('http://'));
    await expect(relay('https://example.com/a')).resolves.toMatchObject({ status: 502 });
  });

  test('rejects a redirect to a blocked host', async () => {
    stubFetch(async () => redirectResponse('https://192.168.1.1/a'));
    await expect(relay('https://example.com/a')).resolves.toMatchObject({ status: 400 });
  });

  test('blocks a public name that resolves into the private range', async () => {
    const fetchMock = stubFetch(async () => jsonResponse('{}'));

    await expect(
      relayJson('https://localtest.me/a', async () => ['127.0.0.1'])
    ).resolves.toMatchObject({ status: 400 });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test('fetches a dual-stack host when every answer is public', async () => {
    const fetchMock = stubFetch(async () => jsonResponse('{"ok":true}'));

    const result = await relayJson('https://ipfs.io/a', async () => [
      '52.3.158.184',
      '2606:4700::6810:84e5',
    ]);

    expect(result).toMatchObject({ status: 200, body: '{"ok":true}' });
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  test('stops when the overall deadline is spent', async () => {
    stubFetch(async () => jsonResponse('{}'));

    await expect(relayJson('https://example.com/a', PUBLIC, 0)).resolves.toMatchObject({
      status: 502,
      body: 'Upstream timeout',
    });
  });

  test('blocks a trailing-dot reserved name', async () => {
    const fetchMock = stubFetch(async () => jsonResponse('{}'));

    await expect(relay('https://localhost./a')).resolves.toMatchObject({ status: 400 });
    await expect(relay('https://foo.local./a')).resolves.toMatchObject({ status: 400 });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test('resolves every redirect hop, so a public redirect cannot reach an internal name', async () => {
    const fetchMock = stubFetch(async () => redirectResponse('https://internal.example/a'));

    await expect(
      relayJson('https://example.com/start', async (host) =>
        host === 'internal.example' ? ['10.0.0.5'] : ['93.184.216.34']
      )
    ).resolves.toMatchObject({ status: 400 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  test('reports upstream HTTP errors', async () => {
    stubFetch(async () => new Response('gone', { status: 404 }));
    await expect(relay('https://example.com/a')).resolves.toMatchObject({
      status: 502,
      body: 'Upstream HTTP 404',
    });
  });

  test('reports a failed body read as unreachable', async () => {
    stubFetch(
      async () =>
        new Response(
          new ReadableStream({
            start(controller) {
              controller.error(new Error('body closed'));
            },
          }),
          { status: 200 }
        )
    );

    await expect(relayJson('https://example.com/a')).resolves.toMatchObject({
      status: 502,
      body: 'Upstream unreachable',
    });
  });

  test('rejects a declared body over the cap', async () => {
    stubFetch(
      async () => new Response('{}', { status: 200, headers: { 'content-length': '999999' } })
    );
    await expect(relay('https://example.com/a')).resolves.toMatchObject({ status: 413 });
  });

  test('rejects a body that grows over the cap', async () => {
    stubFetch(async () => new Response('x'.repeat(300_000), { status: 200 }));
    await expect(relay('https://example.com/a')).resolves.toMatchObject({ status: 413 });
  });

  test('treats an empty body as non-JSON', async () => {
    stubFetch(async () => new Response(null, { status: 200 }));
    await expect(relay('https://example.com/a')).resolves.toMatchObject({
      status: 502,
      body: 'Upstream did not return JSON',
    });
  });

  test('rejects a non-JSON body', async () => {
    stubFetch(async () => new Response('<html></html>', { status: 200 }));
    await expect(relay('https://example.com/a')).resolves.toMatchObject({
      status: 502,
      body: 'Upstream did not return JSON',
    });
  });

  test('stops after too many redirects', async () => {
    stubFetch(async () => redirectResponse('https://example.com/loop'));
    await expect(relay('https://example.com/loop')).resolves.toMatchObject({
      status: 502,
      body: 'Too many redirects',
    });
  });
});
