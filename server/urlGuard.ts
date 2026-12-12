const PRIVATE_IPV4 = [
  /^0\./,
  /^10\./,
  /^127\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^192\.168\./,
  /^198\.(18|19)\./,
  /^(22[4-9]|2[3-5]\d)\./,
  /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./,
];

const IPV4 = /^\d{1,3}(?:\.\d{1,3}){3}$/;

/** Unique local, link local and multicast prefixes, matched on the first hextet. */
const IPV6_PREFIXES = [
  { mask: 0xfe00, base: 0xfc00 },
  { mask: 0xffc0, base: 0xfe80 },
  { mask: 0xff00, base: 0xff00 },
] as const;

function isPrivateIpv4(address: string): boolean {
  return PRIVATE_IPV4.some((pattern) => pattern.test(address));
}

function toHextet(part: string): number | null {
  return /^[0-9a-f]{1,4}$/.test(part) ? Number.parseInt(part, 16) : null;
}

/** Turns a dotted IPv4 tail into two hextets so the address shape stays uniform. */
function expandIpv4Tail(address: string): string | null {
  const lastColon = address.lastIndexOf(':');
  const tail = address.slice(lastColon + 1);

  if (!tail.includes('.')) return address;

  if (!IPV4.test(tail)) return null;

  const octets = tail.split('.').map(Number);

  if (octets.some((octet) => octet > 255)) return null;

  const [a = 0, b = 0, c = 0, d = 0] = octets;

  return `${address.slice(0, lastColon + 1)}${((a << 8) | b).toString(16)}:${((c << 8) | d).toString(16)}`;
}

function hextetsOf(parts: readonly string[]): number[] | null {
  const values: number[] = [];

  for (const part of parts) {
    const value = toHextet(part);

    if (value === null) return null;

    values.push(value);
  }

  return values;
}

type Halves = { head: string[]; rest: string[]; compressed: boolean };

function splitHalves(address: string): Halves | null {
  const halves = address.split('::');

  if (halves.length > 2) return null;

  return {
    head: halves[0] ? halves[0].split(':') : [],
    rest: halves.length === 2 && halves[1] ? halves[1].split(':') : [],
    compressed: halves.length === 2,
  };
}

function parseIpv6(address: string): number[] | null {
  const expanded = expandIpv4Tail(address.split('%')[0] ?? '');

  if (expanded === null) return null;

  const halves = splitHalves(expanded);

  if (halves === null) return null;

  const { head, rest, compressed } = halves;

  if (!compressed && head.length !== 8) return null;

  const missing = 8 - head.length - rest.length;

  if (missing < 0) return null;

  if (compressed && missing < 1) return null;

  return hextetsOf([...head, ...Array<string>(missing).fill('0'), ...rest]);
}

function isUnspecified(hextets: readonly number[]): boolean {
  return hextets.every((value) => value === 0);
}

function isLoopback(hextets: readonly number[]): boolean {
  return hextets.slice(0, 7).every((value) => value === 0) && hextets[7] === 1;
}

function matchesPrefix(hextets: readonly number[], mask: number, base: number): boolean {
  return ((hextets[0] ?? 0) & mask) === base;
}

function isSpecialIpv6(hextets: readonly number[]): boolean {
  return IPV6_PREFIXES.some(({ mask, base }) => matchesPrefix(hextets, mask, base));
}

function isDocumentationIpv6(hextets: readonly number[]): boolean {
  return hextets[0] === 0x2001 && hextets[1] === 0x0db8;
}

function isNat64(hextets: readonly number[]): boolean {
  return (
    hextets[0] === 0x0064 &&
    hextets[1] === 0xff9b &&
    hextets.slice(2, 6).every((value) => value === 0)
  );
}

/**
 * ::ffff:0:0/96 only. Deprecated IPv4-compatible (`::a.b.c.d`) and
 * IPv4-translated (`::ffff:0:a.b.c.d`) forms classify as public; no resolver
 * emits them.
 */
function isMappedIpv4(hextets: readonly number[]): boolean {
  if (!hextets.slice(0, 5).every((value) => value === 0)) return false;

  if (hextets[5] !== 0xffff) return false;

  const g = hextets[6] ?? 0;
  const h = hextets[7] ?? 0;

  return isPrivateIpv4(`${g >> 8}.${g & 0xff}.${h >> 8}.${h & 0xff}`);
}

function isPrivateIpv6(hextets: readonly number[]): boolean {
  const checks = [
    isUnspecified,
    isLoopback,
    isSpecialIpv6,
    isDocumentationIpv6,
    isNat64,
    isMappedIpv4,
  ];

  return checks.some((check) => check(hextets));
}

/**
 * Classifies resolver output (an address, not a name). Names fail closed in
 * {@link blockedHost}; addresses must not, or a single public AAAA record
 * would take down every dual-stack host.
 */
export function blockedAddress(address: string): boolean {
  const clean = address
    .replace(/^\[|\]$/g, '')
    .replace(/\.+$/, '')
    .toLowerCase();

  if (clean === '') return true;

  if (!clean.includes(':')) return !IPV4.test(clean) || isPrivateIpv4(clean);

  const hextets = parseIpv6(clean);

  if (hextets === null) return true;

  return isPrivateIpv6(hextets);
}

function reservedName(host: string): boolean {
  return (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.home.arpa')
  );
}

/**
 * Lowercase, drop IPv6 brackets and any trailing dots. DNS treats
 * `localhost.` exactly like `localhost`, so matching must too.
 */
function normalizeHost(hostname: string): string {
  return hostname
    .replace(/^\[|\]$/g, '')
    .replace(/\.+$/, '')
    .toLowerCase();
}

/** Hosts the server must never fetch on behalf of a browser. */
export function blockedHost(hostname: string): boolean {
  const host = normalizeHost(hostname);

  // An empty host (including an all-dots name) names nothing public.
  if (host === '') return true;

  if (reservedName(host)) return true;

  // Single-label names (including integer/hex/octal IPv4 spellings) are not public DNS names.
  if (!host.includes('.')) return true;

  return PRIVATE_IPV4.some((pattern) => pattern.test(host)) || host.includes(':');
}

/**
 * True when `url` is not safe to fetch. `protocols` is the allow-list; the
 * relay uses https only, while the endpoint probe accepts http as well.
 */
export function blockedUrl(url: URL, protocols: readonly string[] = ['https:']): boolean {
  return !protocols.includes(url.protocol) || blockedHost(url.hostname);
}
