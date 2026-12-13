import { beforeEach, describe, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => ({
  fetchStars: vi.fn(),
  saveStar: vi.fn(),
  deleteStar: vi.fn(),
}));

vi.mock('../../../api', () => api);

type Stars = typeof import('./index');
let stars: Stars;

const ADDRESS = '0x1111111111111111111111111111111111111111';
const OWNER = '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd';

beforeEach(async () => {
  vi.resetModules();
  localStorage.clear();
  api.fetchStars.mockReset();
  api.saveStar.mockReset();
  api.deleteStar.mockReset();
  api.fetchStars.mockResolvedValue([]);
  stars = await import('./index');
});

describe('stars store', () => {
  it('has no stars while signed out', async () => {
    await stars.syncStars(undefined);

    expect(stars.getStarred()).toEqual([]);
    expect(api.fetchStars).not.toHaveBeenCalled();
  });

  it('loads the connected wallet list', async () => {
    api.fetchStars.mockResolvedValue([
      { kind: 'agent', chainId: 8453, id: '7', label: 'Atlas Broker' },
    ]);

    await stars.syncStars(ADDRESS);

    expect(api.fetchStars).toHaveBeenCalledWith(ADDRESS);
    expect(stars.getStarCount()).toBe(1);
    expect(stars.isStarred('agent', 8453, 7n)).toBe(true);
  });

  it('adds a star optimistically and reconciles with the API list', async () => {
    await stars.syncStars(ADDRESS);
    api.saveStar.mockResolvedValue([
      { kind: 'owner', chainId: 8453, id: OWNER, label: 'Owner', image: 'https://img.test/o.png' },
    ]);

    stars.toggleStar({ kind: 'owner', chainId: 8453, id: OWNER.toUpperCase(), label: 'Owner' });

    expect(stars.isStarred('owner', 8453, OWNER)).toBe(true);
    expect(api.saveStar).toHaveBeenCalledWith(ADDRESS, {
      kind: 'owner',
      chainId: 8453,
      id: OWNER,
      label: 'Owner',
    });

    await vi.waitFor(() => {
      expect(stars.getStarred()[0]?.image).toBe('https://img.test/o.png');
    });
  });

  it('rolls the optimistic add back when the API fails', async () => {
    await stars.syncStars(ADDRESS);
    api.saveStar.mockRejectedValue(new Error('offline'));

    stars.toggleStar({ kind: 'agent', chainId: 8453, id: '7', label: 'Atlas Broker' });

    expect(stars.isStarred('agent', 8453, 7n)).toBe(true);

    await vi.waitFor(() => {
      expect(stars.isStarred('agent', 8453, 7n)).toBe(false);
    });
  });

  it('removes a star optimistically and deletes it by the normalized key', async () => {
    api.fetchStars.mockResolvedValue([
      { kind: 'agent', chainId: 8453, id: '7', label: 'Atlas Broker' },
    ]);
    await stars.syncStars(ADDRESS);
    api.deleteStar.mockResolvedValue([]);

    stars.toggleStar({ kind: 'agent', chainId: 8453, id: '7', label: 'Atlas Broker' });

    expect(stars.isStarred('agent', 8453, 7n)).toBe(false);
    expect(api.deleteStar).toHaveBeenCalledWith(ADDRESS, {
      kind: 'agent',
      chainId: 8453,
      id: '7',
      label: 'Atlas Broker',
    });
  });

  it('migrates the localStorage era once and clears the keys', async () => {
    localStorage.setItem(
      'repuscan:stars',
      JSON.stringify([{ kind: 'agent', chainId: 8453, id: '7', label: 'Atlas Broker' }])
    );
    localStorage.setItem(
      'repuscan:bookmarks',
      JSON.stringify({ mainnet: [{ chainId: 1, tokenId: '9' }], testnet: [] })
    );
    const saved: unknown[] = [];
    api.saveStar.mockImplementation(async (_address: string, star: unknown) => {
      saved.push(star);

      return [...saved];
    });

    await stars.syncStars(ADDRESS);

    expect(api.saveStar).toHaveBeenCalledTimes(2);
    expect(stars.isStarred('agent', 8453, 7n)).toBe(true);
    expect(stars.isStarred('agent', 1, 9n)).toBe(true);
    expect(localStorage.getItem('repuscan:stars')).toBeNull();
    expect(localStorage.getItem('repuscan:bookmarks')).toBeNull();
  });

  it('clears the list when the wallet disconnects', async () => {
    api.fetchStars.mockResolvedValue([
      { kind: 'agent', chainId: 8453, id: '7', label: 'Atlas Broker' },
    ]);
    await stars.syncStars(ADDRESS);

    await stars.syncStars(undefined);

    expect(stars.getStarred()).toEqual([]);
  });
});
