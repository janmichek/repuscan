// @vitest-environment node
// The probe runs in Node in production; keep the timer semantics real here.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { probeUrl } from './probe';

/** Every public name resolves to a public address so the tests never touch DNS. */
const PUBLIC = async () => ['93.184.216.34'];

const probe = (raw: string) => probeUrl(raw, PUBLIC);

function response(status: number, headers: Record<string, string> = {}): Response {
  return new Response(null, { status, headers });
}

afterEach(() => vi.unstubAllGlobals());

describe('probeUrl', () => {
  it('reports status, latency and content type', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => response(200, { 'content-type': 'application/json' }))
    );
    const result = await probe('https://probe-ok.example/health');
    expect(result).toMatchObject({ ok: true, status: 200, contentType: 'application/json' });
    expect(result.latencyMs).toBeGreaterThanOrEqual(0);
  });

  it('keeps a non-2xx answer as a result, not a throw', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => response(503))
    );
    await expect(probe('https://probe-503.example/health')).resolves.toMatchObject({
      ok: false,
      status: 503,
    });
  });

  it('follows a redirect and reports the final URL', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(response(302, { location: '/next' }))
      .mockResolvedValueOnce(response(200));

    vi.stubGlobal('fetch', fetchMock);
    const result = await probe('https://probe-redirect.example/start');
    expect(result).toMatchObject({
      ok: true,
      status: 200,
      finalUrl: 'https://probe-redirect.example/next',
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('refuses a private host before fetching', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    await expect(probe('http://127.0.0.1/health')).resolves.toMatchObject({
      error: 'blocked-url',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('blocks a public name that resolves into the private range', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    await expect(
      probeUrl('https://localtest.me/health', async () => ['127.0.0.1'])
    ).resolves.toMatchObject({ error: 'blocked-url' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('blocks a trailing-dot reserved name', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    await expect(probe('https://localhost./health')).resolves.toMatchObject({
      error: 'blocked-url',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reports an unreachable host and a bad URL', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Promise.reject(new TypeError('offline')))
    );
    await expect(probe('https://probe-down.example/health')).resolves.toMatchObject({
      error: 'unreachable',
    });
    await expect(probe('not a url')).resolves.toMatchObject({ error: 'bad-url' });
  });

  it('rejects a URL longer than the cap', async () => {
    const long = `https://probe-long.example/${'a'.repeat(2_100)}`;
    await expect(probe(long)).resolves.toMatchObject({ error: 'url-too-long' });
  });

  it('rejects a redirect with no location at all', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => response(302))
    );
    await expect(probe('https://probe-no-redirect.example/start')).resolves.toMatchObject({
      error: 'bad-redirect',
    });
  });

  it('rejects a redirect without a usable location', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => response(302, { location: 'http://[bad' }))
    );
    await expect(probe('https://probe-bad-redirect.example/start')).resolves.toMatchObject({
      error: 'bad-redirect',
    });
  });

  it('stops at the total deadline across DNS and redirects', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_input: string | URL | Request, init?: RequestInit) =>
          new Promise((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () =>
              reject(new DOMException('The operation was aborted', 'TimeoutError'))
            );
          })
      )
    );

    await expect(probeUrl('https://probe-slow.example/health', PUBLIC, 20)).resolves.toMatchObject({
      error: 'unreachable',
    });
  });

  it('fails without fetching when the deadline is already spent', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await expect(probeUrl('https://probe-spent.example/health', PUBLIC, 0)).resolves.toMatchObject({
      error: 'unreachable',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('spends the DNS budget from the shared deadline', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const started = Date.now();

    const result = await probeUrl(
      'https://probe-dns-slow.example/health',
      () => new Promise(() => {}),
      50
    );

    // A lookup that ran out of budget says nothing about the URL being blocked.
    expect(result).toMatchObject({ error: 'unreachable' });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(Date.now() - started).toBeLessThan(2_000);
  });

  it('gives DNS no fresh budget on a redirect hop', async () => {
    const fetchMock = vi.fn(async () => response(302, { location: '/next' }));
    vi.stubGlobal('fetch', fetchMock);

    let lookups = 0;

    const resolve = async () => {
      lookups += 1;

      if (lookups === 1) return ['93.184.216.34'];

      return new Promise<readonly string[]>(() => {});
    };

    const started = Date.now();
    const result = await probeUrl('https://probe-dns-hop.example/start', resolve, 150);

    expect(result).toMatchObject({
      error: 'unreachable',
      finalUrl: 'https://probe-dns-hop.example/next',
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(Date.now() - started).toBeLessThan(2_000);
  });

  it('stops after the redirect budget', async () => {
    const fetchMock = vi.fn(async () => response(302, { location: '/again' }));
    vi.stubGlobal('fetch', fetchMock);
    await expect(probe('https://probe-loop.example/start')).resolves.toMatchObject({
      error: 'too-many-redirects',
    });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('serves the second call from the cache', async () => {
    const fetchMock = vi.fn(async () => response(200));
    vi.stubGlobal('fetch', fetchMock);
    await probe('https://probe-cached.example/health');
    await probe('https://probe-cached.example/health');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
