import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type ThemeModule = typeof import('./theme');

type MediaState = {
  matches: boolean;
  listeners: Array<() => void>;
};

let media: MediaState;

function mediaQuery(): MediaQueryList {
  return {
    media: '(prefers-color-scheme: light)',
    get matches() {
      return media.matches;
    },
    addEventListener: (_type: string, listener: () => void) => {
      media.listeners.push(listener);
    },
    removeEventListener: vi.fn(),
  } as unknown as MediaQueryList;
}

function setMeta(): void {
  document.head.innerHTML =
    '<meta name="color-scheme" content="light dark"><meta name="theme-color" content="#071018">';
}

async function load(
  options: { systemLight?: boolean; stored?: string } = {}
): Promise<ThemeModule> {
  vi.resetModules();
  localStorage.clear();
  if (options.stored !== undefined) localStorage.setItem('repuscan:theme', options.stored);
  media = { matches: options.systemLight ?? false, listeners: [] };
  document.documentElement.removeAttribute('data-theme');
  setMeta();
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => mediaQuery())
  );
  return import('./theme');
}

beforeEach(() => {
  vi.restoreAllMocks();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('theme store', () => {
  it('defaults to auto and follows a light system preference', async () => {
    const theme = await load({ systemLight: true });

    expect(theme.getThemeSnapshot()).toEqual({ mode: 'auto', scheme: 'light', system: 'light' });
  });

  it('defaults to dark when the system has no light preference', async () => {
    const theme = await load();

    expect(theme.getThemeSnapshot()).toEqual({ mode: 'auto', scheme: 'dark', system: 'dark' });
  });

  it('reads a stored override instead of the system', async () => {
    const theme = await load({ systemLight: false, stored: 'light' });

    expect(theme.getThemeSnapshot()).toEqual({ mode: 'light', scheme: 'light', system: 'dark' });
  });

  it('ignores an unknown stored value', async () => {
    const theme = await load({ stored: 'sepia' });

    expect(theme.getThemeSnapshot().mode).toBe('auto');
  });

  it('falls back to auto when storage throws', async () => {
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const theme = await load();

    expect(theme.getThemeSnapshot().mode).toBe('auto');

    getItem.mockRestore();
  });

  it('applies an override to the document and persists it', async () => {
    const theme = await load();

    theme.setThemeMode('dark');

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe(
      'dark'
    );
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe(
      '#071018'
    );
    expect(localStorage.getItem('repuscan:theme')).toBe('dark');
  });

  it('returns to the system by removing the stored value', async () => {
    const theme = await load({ systemLight: true, stored: 'dark' });

    theme.setThemeMode('auto');

    expect(localStorage.getItem('repuscan:theme')).toBeNull();
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
    expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe(
      'light dark'
    );
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe(
      '#f2f7fa'
    );
  });

  it('keeps the choice for the session when storage is blocked', async () => {
    const theme = await load();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    theme.setThemeMode('light');

    expect(theme.getThemeSnapshot().mode).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('notifies subscribers only when the mode changes', async () => {
    const theme = await load();
    const listener = vi.fn();
    const unsubscribe = theme.subscribeTheme(listener);

    theme.setThemeMode('light');
    theme.setThemeMode('light');
    unsubscribe();
    theme.setThemeMode('dark');

    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('is a no-op before init when the mode did not change', async () => {
    const theme = await load();

    theme.setThemeMode('auto');

    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  });

  it('tracks the system preference while auto is active', async () => {
    const theme = await load({ systemLight: false });
    const listener = vi.fn();
    theme.subscribeTheme(listener);
    theme.initTheme();

    expect(media.listeners).toHaveLength(1);

    media.matches = true;
    media.listeners[0]?.();

    expect(theme.getThemeSnapshot()).toEqual({ mode: 'auto', scheme: 'light', system: 'light' });
    expect(listener).toHaveBeenCalledTimes(1);
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe(
      '#f2f7fa'
    );
  });

  it('keeps a pinned mode while the system preference changes', async () => {
    const theme = await load({ stored: 'dark' });
    const listener = vi.fn();
    theme.subscribeTheme(listener);
    theme.initTheme();

    media.matches = true;
    media.listeners[0]?.();

    expect(theme.getThemeSnapshot()).toEqual({ mode: 'dark', scheme: 'dark', system: 'light' });
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('initializes once', async () => {
    const theme = await load();

    theme.initTheme();
    theme.initTheme();

    expect(media.listeners).toHaveLength(1);

    theme.setThemeMode('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('adopts a choice made in another tab', async () => {
    const theme = await load();
    theme.initTheme();

    localStorage.setItem('repuscan:theme', 'light');
    window.dispatchEvent(new StorageEvent('storage', { key: 'repuscan:theme' }));

    expect(theme.getThemeSnapshot()).toEqual({ mode: 'light', scheme: 'light', system: 'dark' });
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('clears the override when another tab returns to auto', async () => {
    const theme = await load({ stored: 'light' });
    theme.initTheme();

    localStorage.removeItem('repuscan:theme');
    window.dispatchEvent(new StorageEvent('storage', { key: 'repuscan:theme' }));

    expect(theme.getThemeSnapshot().mode).toBe('auto');
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  });

  it('ignores storage events for other keys', async () => {
    const theme = await load({ stored: 'light' });
    theme.initTheme();

    localStorage.setItem('repuscan:theme', 'dark');
    window.dispatchEvent(new StorageEvent('storage', { key: 'repuscan:env' }));

    expect(theme.getThemeSnapshot().mode).toBe('light');
  });

  it('survives an environment without matchMedia', async () => {
    vi.resetModules();
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    setMeta();
    vi.stubGlobal('matchMedia', undefined);

    const theme = await import('./theme');

    expect(theme.getThemeSnapshot()).toEqual({ mode: 'auto', scheme: 'dark', system: 'dark' });
    theme.initTheme();
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  });
});
