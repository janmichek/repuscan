import { lookup } from 'node:dns/promises';
import { blockedAddress, blockedUrl } from './urlGuard';

export type HostResolver = (hostname: string) => Promise<readonly string[]>;

/** A slow nameserver must not pin a request socket on a public route. */
export const DNS_TIMEOUT_MS = 2_000;

/** Resolves through the system resolver; tests inject a deterministic fake. */
export const systemResolver: HostResolver = async (hostname) => {
  const addresses = await lookup(hostname, { all: true });

  return addresses.map((entry) => entry.address);
};

/** Resolves with a hard budget; a timeout is an empty answer and therefore blocked. */
async function resolveWithin(
  resolve: HostResolver,
  hostname: string,
  timeoutMs: number
): Promise<readonly string[]> {
  let timer: ReturnType<typeof setTimeout> | undefined;

  try {
    return await Promise.race([
      resolve(hostname),
      new Promise<readonly string[]>((settle) => {
        timer = setTimeout(() => settle([]), timeoutMs);
      }),
    ]);
  } catch {
    return [];
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

/**
 * Blocks a URL when its hostname is reserved *or* resolves to a private
 * address. Lookup failure or a timeout is treated as blocked; a public
 * hostname whose DNS later changes is not pinned, so the caller must still
 * run behind a network egress policy.
 */
export async function blockedResolvedUrl(
  url: URL,
  resolve: HostResolver = systemResolver,
  protocols: readonly string[] = ['https:'],
  timeoutMs: number = DNS_TIMEOUT_MS
): Promise<boolean> {
  if (blockedUrl(url, protocols)) return true;

  const addresses = await resolveWithin(resolve, url.hostname, timeoutMs);

  return addresses.length === 0 || addresses.some((address) => blockedAddress(address));
}
