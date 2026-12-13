import { blockedResolvedUrl, DNS_TIMEOUT_MS, systemResolver, type HostResolver } from './dnsGuard';
import { createTtlCache } from './cache';
import type { ProbeResult } from '../shared/schemas';

export type { ProbeResult };

/** Total budget for the probe; Vercel kills the function at 10 s. */
const PROBE_DEADLINE_MS = 5_000;

const MAX_HOPS = 3;
const MAX_URL_LENGTH = 2_048;
const CACHE_TTL_MS = 5 * 60_000;

/** Bounded so an attacker cannot mint one entry per unique URL. */
const MAX_CACHE_ENTRIES = 500;

/** No request without this much budget; lookup timers clamp to whole milliseconds. */
const MIN_BUDGET_MS = 1;

const cache = createTtlCache<ProbeResult>(CACHE_TTL_MS, MAX_CACHE_ENTRIES, Date.now);

function failure(error: ProbeResult['error'], finalUrl: string, checkedAt: number): ProbeResult {
  return {
    ok: false,
    status: null,
    latencyMs: null,
    contentType: null,
    finalUrl,
    checkedAt,
    error,
  };
}

type Hop = { result: ProbeResult } | { next: URL };

async function cancelBody(response: Response): Promise<void> {
  try {
    await response.body?.cancel();
  } catch {
    // A body that cannot be cancelled is already gone.
  }
}

function redirectHop(response: Response, current: URL, checkedAt: number): Hop {
  const location = response.headers.get('location');

  if (!location) return { result: failure('bad-redirect', current.href, checkedAt) };

  try {
    return { next: new URL(location, current) };
  } catch {
    return { result: failure('bad-redirect', current.href, checkedAt) };
  }
}

async function readHop(current: URL, checkedAt: number, timeoutMs: number): Promise<Hop> {
  const started = Date.now();
  let response: Response;

  try {
    response = await fetch(current, {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(Math.max(MIN_BUDGET_MS, Math.ceil(timeoutMs))),
      headers: { accept: '*/*' },
    });
  } catch {
    return { result: failure('unreachable', current.href, checkedAt) };
  }

  const latencyMs = Date.now() - started;

  if (response.status >= 300 && response.status < 400) {
    await cancelBody(response);

    return redirectHop(response, current, checkedAt);
  }

  const result: ProbeResult = {
    ok: response.status >= 200 && response.status < 300,
    status: response.status,
    latencyMs,
    contentType: response.headers.get('content-type'),
    finalUrl: current.href,
    checkedAt,
  };

  await cancelBody(response);

  return { result };
}

type ProbeStep = { done: true; result: ProbeResult } | { done: false; next: URL };

/** One guarded hop; DNS and the fetch both spend from the shared deadline. */
async function probeHop(
  current: URL,
  checkedAt: number,
  deadline: number,
  resolve: HostResolver
): Promise<ProbeStep> {
  const remaining = deadline - performance.now();

  if (remaining <= 0)
    return { done: true, result: failure('unreachable', current.href, checkedAt) };

  // Resolve every hop, not just the first: a redirect must not reach an
  // internal address, and a public name may point into the private range.
  // The DNS budget comes out of the same deadline.
  const dnsBudget = Math.max(MIN_BUDGET_MS, Math.ceil(Math.min(DNS_TIMEOUT_MS, remaining)));
  const blocked = await blockedResolvedUrl(current, resolve, ['http:', 'https:'], dnsBudget);

  // A lookup that hit the deadline is a spent budget, not a blocked URL, and
  // DNS may have used the rest of it: never open a request without a budget.
  const left = deadline - performance.now();

  if (left < MIN_BUDGET_MS)
    return { done: true, result: failure('unreachable', current.href, checkedAt) };

  if (blocked) return { done: true, result: failure('blocked-url', current.href, checkedAt) };

  const step = await readHop(current, checkedAt, left);

  if ('result' in step) return { done: true, result: step.result };

  return { done: false, next: step.next };
}

/**
 * GET an endpoint and keep only its response headers. The body is cancelled,
 * so a large or streaming service cannot tie up the worker. Redirects are
 * followed manually so every hop is checked by the same URL guard, and DNS
 * lookups plus every hop share one deadline so the probe stays under the
 * platform function limit.
 */
export async function probeUrl(
  raw: string,
  resolve: HostResolver = systemResolver,
  deadlineMs: number = PROBE_DEADLINE_MS
): Promise<ProbeResult> {
  const checkedAt = Date.now();
  // A monotonic clock: a system time step must not stretch the budget.
  const deadline = performance.now() + deadlineMs;
  let current: URL;

  try {
    current = new URL(raw);
  } catch {
    return failure('bad-url', raw, checkedAt);
  }

  if (current.href.length > MAX_URL_LENGTH) return failure('url-too-long', current.href, checkedAt);

  const original = current.href;
  const cached = cache.get(original);

  if (cached !== undefined) return cached;

  for (let hop = 0; hop < MAX_HOPS; hop++) {
    const step = await probeHop(current, checkedAt, deadline, resolve);

    if (step.done) {
      // Only cache successful terminal answers; failures stay uncached.
      if (step.result.ok) cache.set(original, step.result);

      return step.result;
    }

    current = step.next;
  }

  return failure('too-many-redirects', current.href, checkedAt);
}
