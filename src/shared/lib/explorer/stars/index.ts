/**
 * Stars for agents, owners and reviewers, saved in the API against the signing-in
 * wallet address. The store stays optimistic for the click and reconciles with the
 * list the API returns; signed-out visitors have no stars at all.
 */
import { deleteStar, fetchStars, saveStar } from '../../../api';
import { getWallet } from '../wallet';

export type StarKind = 'agent' | 'owner' | 'reviewer';

export type Star = {
  kind: StarKind;
  chainId: number;
  id: string;
  label: string;
  image?: string;
};

const KINDS: readonly StarKind[] = ['agent', 'owner', 'reviewer'];
const KEY = 'repuscan:stars';
const LEGACY_KEY = 'repuscan:bookmarks';

type Listener = () => void;
const listeners = new Set<Listener>();

/** The wallet whose stars are loaded; undefined when signed out. */
let address: string | undefined;
let rows: Star[] = [];
/** Addresses whose local list has been pushed to the API. */
const migrated = new Set<string>();
let loadToken = 0;
/** Bumped by every optimistic toggle so an older response cannot overwrite it. */
let mutation = 0;

function normalizeId(kind: StarKind, id: string | bigint): string {
  const value = id.toString().trim();
  return kind === 'agent' ? value : value.toLowerCase();
}

export function starKey(kind: StarKind, chainId: number, id: string | bigint): string {
  return `${kind}:${chainId}:${normalizeId(kind, id)}`;
}

type StarLike = {
  kind: StarKind;
  chainId: number;
  id: string;
  label: string;
  image?: string | undefined;
};

function normalize(star: StarLike): Star {
  return {
    kind: star.kind,
    chainId: star.chainId,
    id: normalizeId(star.kind, star.id),
    label: star.label,
    ...(star.image ? { image: star.image } : {}),
  };
}

function valid(value: unknown): value is Star {
  if (typeof value !== 'object' || value === null) return false;
  const row = value as Partial<Star>;
  return (
    KINDS.includes(row.kind as StarKind) &&
    Number.isInteger(row.chainId) &&
    typeof row.id === 'string' &&
    row.id !== '' &&
    typeof row.label === 'string' &&
    (row.image === undefined || typeof row.image === 'string')
  );
}

function loadStored(): Star[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data) ? data.filter(valid) : [];
  } catch {
    return [];
  }
}

function loadLegacy(): Star[] {
  let raw: string | null;
  try {
    raw = localStorage.getItem(LEGACY_KEY);
    if (raw === null) return [];
  } catch {
    return [];
  }
  try {
    const data = JSON.parse(raw) as { mainnet?: unknown; testnet?: unknown };
    const rows = [
      ...(Array.isArray(data.mainnet) ? data.mainnet : []),
      ...(Array.isArray(data.testnet) ? data.testnet : []),
    ];
    return rows.flatMap((row): Star[] => {
      const { chainId, tokenId } = (row ?? {}) as { chainId?: unknown; tokenId?: unknown };
      if (!Number.isInteger(chainId) || typeof tokenId !== 'string' || !/^\d+$/.test(tokenId))
        return [];
      return [{ kind: 'agent', chainId: chainId as number, id: tokenId, label: '' }];
    });
  } catch {
    return [];
  }
}

/** The stars this browser saved before the API owned them. */
function loadLocal(): Star[] {
  const stored = loadStored();
  const legacy = loadLegacy();
  if (legacy.length === 0) return stored;
  const seen = new Set(stored.map((row) => starKey(row.kind, row.chainId, row.id)));

  return [...stored, ...legacy.filter((row) => !seen.has(starKey(row.kind, row.chainId, row.id)))];
}

function clearLocal(): void {
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem(LEGACY_KEY);
  } catch {
    // Private mode: nothing was stored to begin with.
  }
}

function merge(remote: Star[], local: Star[]): Star[] {
  const seen = new Set(remote.map((row) => starKey(row.kind, row.chainId, row.id)));

  return [...remote, ...local.filter((row) => !seen.has(starKey(row.kind, row.chainId, row.id)))];
}

function emit(): void {
  listeners.forEach((listener) => listener());
}

function publish(next: readonly StarLike[]): void {
  rows = next.map(normalize);
  emit();
}

export function getStarred(): Star[] {
  return rows;
}

export function getStarCount(): number {
  return rows.length;
}

export function subscribeStars(listener: Listener): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function isStarred(kind: StarKind, chainId: number, id: string | bigint): boolean {
  const key = starKey(kind, chainId, id);

  return rows.some((row) => starKey(row.kind, row.chainId, row.id) === key);
}

/**
 * Loads the signed-in wallet's stars and pushes any list this browser kept from
 * the localStorage era. Called when the wallet address changes.
 */
export async function syncStars(next?: string): Promise<void> {
  const key = next?.toLowerCase();

  if (key === address) {
    if (key === undefined || migrated.has(key)) return;
  } else {
    address = key;
    rows = [];
    loadToken += 1;
    emit();
  }

  if (key === undefined) return;

  const token = ++loadToken;
  const mutationAtStart = mutation;
  const local = loadLocal();

  if (local.length > 0) publish(merge(rows, local));

  try {
    const remote = await fetchStars(key);

    if (token !== loadToken) return;

    let latest = remote;

    if (local.length > 0) {
      for (const star of local) latest = await saveStar(key, normalize(star));

      if (token !== loadToken) return;

      clearLocal();
    }

    if (mutation !== mutationAtStart) return;

    publish(latest);
    migrated.add(key);
  } catch {
    // Offline or the API is unavailable; keep the local list on screen.
  }
}

function activeAddress(): string | undefined {
  const wallet = getWallet();

  return address ?? (wallet.status === 'connected' ? wallet.address?.toLowerCase() : undefined);
}

export function toggleStar(entry: {
  kind: StarKind;
  chainId: number;
  id: string | bigint;
  label: string;
  image?: string;
}): void {
  const owner = activeAddress();

  if (owner === undefined) return;

  const star = normalize({
    kind: entry.kind,
    chainId: entry.chainId,
    id: normalizeId(entry.kind, entry.id),
    label: entry.label,
    ...(entry.image ? { image: entry.image } : {}),
  });
  const key = starKey(star.kind, star.chainId, star.id);
  const on = rows.some((row) => starKey(row.kind, row.chainId, row.id) === key);
  const previous = rows;
  const stamp = ++mutation;

  rows = on
    ? rows.filter((row) => starKey(row.kind, row.chainId, row.id) !== key)
    : [star, ...rows];
  emit();

  const request = on ? deleteStar(owner, star) : saveStar(owner, star);

  void request
    .then((next) => {
      if (stamp === mutation && activeAddress() === owner) publish(next);
    })
    .catch(() => {
      if (stamp === mutation && activeAddress() === owner) publish(previous);
    });
}
