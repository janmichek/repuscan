import { Hono } from 'hono';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { StarRow } from '../../shared/schemas';
import type { StarStore } from '../db/starStore';
import { createStarRoutes } from './stars';

afterEach(() => {
  vi.restoreAllMocks();
});

const ADDRESS = '0x1111111111111111111111111111111111111111';

const STAR: StarRow = {
  kind: 'agent',
  chainId: 8453,
  id: '7',
  label: 'Atlas Broker',
  image: 'https://example.test/atlas.png',
};

function fakeStore(overrides: Partial<StarStore> = {}) {
  const mocks = {
    listStars: vi.fn(async () => [STAR]),
    putStar: vi.fn(async () => [STAR]),
    removeStar: vi.fn(async () => []),
  };

  const store: StarStore = { ...mocks, ...overrides };

  const app = new Hono();
  app.route('/api', createStarRoutes(store));

  return { app, mocks };
}

describe('star routes', () => {
  it('lists the wallet stars without caching them', async () => {
    const { app, mocks } = fakeStore();
    const response = await app.request(`/api/stars/${ADDRESS}`);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ items: [STAR] });
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(mocks.listStars).toHaveBeenCalledWith(ADDRESS);
  });

  it('rejects a malformed address', async () => {
    const { app, mocks } = fakeStore();
    const response = await app.request('/api/stars/not-an-address');

    expect(response.status).toBe(400);
    expect(mocks.listStars).not.toHaveBeenCalled();
  });

  it('answers 503 when stars cannot be read', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const { app } = fakeStore({
      listStars: async () => {
        throw new Error('db down');
      },
    });

    const response = await app.request(`/api/stars/${ADDRESS}`);

    expect(response.status).toBe(503);
    expect(response.headers.get('cache-control')).toBe('no-store');
  });

  it('upserts a star and returns the list', async () => {
    const { app, mocks } = fakeStore();

    const response = await app.request(`/api/stars/${ADDRESS}/agent/8453/7`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ label: 'Atlas Broker', image: 'https://example.test/atlas.png' }),
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ items: [STAR] });
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(mocks.putStar).toHaveBeenCalledWith(ADDRESS, {
      kind: 'agent',
      chainId: 8453,
      id: '7',
      label: 'Atlas Broker',
      image: 'https://example.test/atlas.png',
    });
  });

  it('omits an absent image from the write', async () => {
    const { app, mocks } = fakeStore();

    const response = await app.request(`/api/stars/${ADDRESS}/agent/8453/7`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ label: 'Atlas Broker' }),
    });

    expect(response.status).toBe(200);
    expect(mocks.putStar).toHaveBeenCalledWith(ADDRESS, {
      kind: 'agent',
      chainId: 8453,
      id: '7',
      label: 'Atlas Broker',
    });
  });

  it('rejects a bad kind, chain or body', async () => {
    const { app, mocks } = fakeStore();

    const badKind = await app.request(`/api/stars/${ADDRESS}/nope/8453/7`, {
      method: 'PUT',
      body: JSON.stringify({ label: 'x' }),
    });

    const badChain = await app.request(`/api/stars/${ADDRESS}/agent/0/7`, {
      method: 'PUT',
      body: JSON.stringify({ label: 'x' }),
    });

    const badBody = await app.request(`/api/stars/${ADDRESS}/agent/8453/7`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ label: 7 }),
    });

    const noBody = await app.request(`/api/stars/${ADDRESS}/agent/8453/7`, {
      method: 'PUT',
    });

    expect([badKind.status, badChain.status, badBody.status, noBody.status]).toEqual([
      400, 400, 400, 400,
    ]);
    expect(mocks.putStar).not.toHaveBeenCalled();
  });

  it('answers 503 when a write fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const { app } = fakeStore({
      putStar: async () => {
        throw new Error('db down');
      },
    });

    const response = await app.request(`/api/stars/${ADDRESS}/agent/8453/7`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ label: 'Atlas Broker' }),
    });

    expect(response.status).toBe(503);
  });

  it('removes a star and returns the list', async () => {
    const { app, mocks } = fakeStore();

    const response = await app.request(`/api/stars/${ADDRESS}/owner/8453/0xabc`, {
      method: 'DELETE',
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ items: [] });
    expect(mocks.removeStar).toHaveBeenCalledWith(ADDRESS, {
      kind: 'owner',
      chainId: 8453,
      id: '0xabc',
    });
  });

  it('rejects a malformed delete', async () => {
    const { app, mocks } = fakeStore();

    const badKind = await app.request(`/api/stars/${ADDRESS}/nope/8453/7`, {
      method: 'DELETE',
    });

    expect(badKind.status).toBe(400);
    expect(mocks.removeStar).not.toHaveBeenCalled();
  });

  it('answers 503 when a delete fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const { app } = fakeStore({
      removeStar: async () => {
        throw new Error('db down');
      },
    });

    const response = await app.request(`/api/stars/${ADDRESS}/agent/8453/7`, {
      method: 'DELETE',
    });

    expect(response.status).toBe(503);
  });
});
