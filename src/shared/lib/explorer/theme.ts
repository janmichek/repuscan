export type ThemeMode = 'auto' | 'light' | 'dark';

export type ThemeScheme = 'light' | 'dark';

export type ThemeSnapshot = {
  mode: ThemeMode;
  /** The scheme the page renders right now. */
  scheme: ThemeScheme;
  /** The OS preference, kept current even while a mode is pinned. */
  system: ThemeScheme;
};

const KEY = 'repuscan:theme';
const LIGHT_QUERY = '(prefers-color-scheme: light)';

type Listener = () => void;

function storedMode(): ThemeMode {
  try {
    const value = localStorage.getItem(KEY);
    return value === 'light' || value === 'dark' ? value : 'auto';
  } catch {
    return 'auto';
  }
}

function systemScheme(): ThemeScheme {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'dark';
  return window.matchMedia(LIGHT_QUERY).matches ? 'light' : 'dark';
}

function resolve(mode: ThemeMode): ThemeSnapshot {
  const system = systemScheme();
  return { mode, scheme: mode === 'auto' ? system : mode, system };
}

let mode: ThemeMode = typeof window === 'undefined' ? 'auto' : storedMode();
let snapshot: ThemeSnapshot = resolve(mode);
const listeners = new Set<Listener>();
let started = false;

function refresh(): void {
  snapshot = resolve(mode);
}

export function getThemeSnapshot(): ThemeSnapshot {
  return snapshot;
}

function notify(): void {
  for (const listener of listeners) listener();
}

/**
 * The CSS reads the scheme from `color-scheme` (auto keeps the OS preference),
 * so `data-theme` only carries an explicit override. The meta tags mirror the
 * mode for the browser UI and for the first paint before the app loads.
 */
function applyToDocument(): void {
  if (typeof document === 'undefined') return;

  const root = document.documentElement;

  if (snapshot.mode === 'auto') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', snapshot.mode);

  const schemeMeta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (schemeMeta !== null) {
    schemeMeta.setAttribute('content', snapshot.mode === 'auto' ? 'light dark' : snapshot.mode);
  }

  const colorMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (colorMeta !== null) {
    colorMeta.setAttribute('content', snapshot.scheme === 'light' ? '#f2f7fa' : '#071018');
  }
}

export function setThemeMode(next: ThemeMode): void {
  if (next === mode) return;

  mode = next;

  try {
    if (next === 'auto') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, next);
  } catch {
    // Private mode: the choice still holds for this session.
  }

  refresh();
  applyToDocument();
  notify();
}

function onSchemeChange(): void {
  const before = snapshot.system;
  refresh();
  if (snapshot.system === before) return;
  applyToDocument();
  notify();
}

function onStorage(event: StorageEvent): void {
  if (event.key !== KEY && event.key !== null) return;
  mode = storedMode();
  refresh();
  applyToDocument();
  notify();
}

export function subscribeTheme(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function initTheme(): void {
  if (typeof window === 'undefined' || started) return;

  started = true;
  refresh();
  applyToDocument();

  if (typeof window.matchMedia === 'function') {
    window.matchMedia(LIGHT_QUERY).addEventListener('change', onSchemeChange);
  }

  window.addEventListener('storage', onStorage);
}
