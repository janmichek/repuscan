import { blockedResolvedUrl, DNS_TIMEOUT_MS, systemResolver, type HostResolver } from './dnsGuard';

/** Total budget for the whole relay; Vercel kills the function at 10 s. */
const RELAY_DEADLINE_MS = 7_000;

const MAX_BYTES = 256 * 1024;
const MAX_HOPS = 5;

type RelayResult = { status: number; body: string; type: string };

type Step = { result: RelayResult } | { next: URL };

async function readCapped(response: Response): Promise<string | null> {
  const declared = Number(response.headers.get('content-length') ?? 0);

  if (declared > MAX_BYTES) return null;
  const reader = response.body?.getReader();

  if (!reader) return '';
  const chunks: Uint8Array[] = [];
  let total = 0;

  for (;;) {
    const { done, value } = await reader.read();

    if (done) break;
    total += value.byteLength;

    if (total > MAX_BYTES) {
      await reader.cancel();

      return null;
    }

    chunks.push(value);
  }

  const body = new Uint8Array(total);
  let offset = 0;

  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return new TextDecoder().decode(body);
}

function redirectTarget(response: Response, current: URL): URL | null {
  const location = response.headers.get('location');

  if (!location) return null;

  try {
    return new URL(location, current);
  } catch {
    return null;
  }
}

function jsonFailure(text: string | null): RelayResult | null {
  if (text === null) return { status: 413, body: 'Too large', type: 'text/plain' };

  try {
    JSON.parse(text);
  } catch {
    return { status: 502, body: 'Upstream did not return JSON', type: 'text/plain' };
  }

  return null;
}

/** A shared deadline that fired is a gateway timeout; anything else is upstream failure. */
function unreachable(deadline: AbortSignal): RelayResult {
  return deadline.aborted
    ? { status: 504, body: 'Upstream timed out', type: 'text/plain' }
    : { status: 502, body: 'Upstream unreachable', type: 'text/plain' };
}

async function fetchStep(current: URL, deadline: AbortSignal): Promise<Step> {
  let response: Response;

  try {
    response = await fetch(current, {
      redirect: 'manual',
      signal: deadline,
    });
  } catch {
    return { result: unreachable(deadline) };
  }

  if (response.status >= 300 && response.status < 400) {
    const next = redirectTarget(response, current);

    return next ? { next } : { result: { status: 502, body: 'Bad redirect', type: 'text/plain' } };
  }

  if (response.status < 200 || response.status >= 300) {
    return {
      result: { status: 502, body: `Upstream HTTP ${response.status}`, type: 'text/plain' },
    };
  }

  let text: string | null;

  try {
    text = await readCapped(response);
  } catch {
    return { result: unreachable(deadline) };
  }

  const failure = jsonFailure(text);

  if (failure) return { result: failure };

  return { result: { status: 200, body: text ?? '', type: 'application/json' } };
}

/**
 * Relays JSON from a public https URL, for files served without CORS headers.
 * `deadlineMs` is the total budget for the call; every hop, every DNS lookup
 * and the body read spend from it so a slow upstream cannot pin the worker.
 */
export async function relayJson(
  raw: string,
  resolve: HostResolver = systemResolver,
  deadlineMs: number = RELAY_DEADLINE_MS
): Promise<RelayResult> {
  let current: URL;

  try {
    current = new URL(raw);
  } catch {
    return { status: 400, body: 'Bad url', type: 'text/plain' };
  }

  const deadlineAt = Date.now() + deadlineMs;
  const deadline = AbortSignal.timeout(deadlineMs);

  for (let hop = 0; hop < MAX_HOPS; hop++) {
    const remaining = deadlineAt - Date.now();

    if (remaining <= 0) return { status: 502, body: 'Upstream timeout', type: 'text/plain' };

    // Resolve every hop, not just the first: a redirect must not reach an
    // internal address, and a public name may point into the private range.
    // The DNS budget comes out of the same deadline, so redirects cannot add
    // a second full DNS timeout to the call.
    if (
      await blockedResolvedUrl(current, resolve, ['https:'], Math.min(DNS_TIMEOUT_MS, remaining))
    ) {
      return { status: 400, body: 'Blocked url', type: 'text/plain' };
    }

    const step = await fetchStep(current, deadline);

    if ('result' in step) return step.result;

    current = step.next;
  }

  return { status: 502, body: 'Too many redirects', type: 'text/plain' };
}

export async function relayResponse(
  raw: string,
  resolve: HostResolver = systemResolver,
  deadlineMs: number = RELAY_DEADLINE_MS
): Promise<Response> {
  const relayed = await relayJson(raw, resolve, deadlineMs);

  return new Response(relayed.body, {
    status: relayed.status,
    headers: {
      'content-type': relayed.type,
      // Arbitrary upstream bodies must not be cached by a shared CDN.
      'cache-control': relayed.status === 200 ? 'private, max-age=300' : 'no-store',
      'x-content-type-options': 'nosniff',
    },
  });
}
