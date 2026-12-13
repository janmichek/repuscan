/**
 * Response headers for the UI and the API. The Vite build is served by Vercel
 * (see `vercel.json`) and by the Bun server (see `server/index.ts`), so the
 * same policy is applied on both paths. `securityHeaders.test.ts` keeps the
 * two copies in sync.
 *
 * The CSP is deliberately pragmatic: wallet providers need Privy and
 * WalletConnect iframes, and the explorer fetches user-configured RPC, IPFS
 * and subgraph endpoints. Script execution stays locked to this origin; images
 * and connections may use any https/wss host.
 */
const CSP_DIRECTIVES = {
  defaultSrc: ["'self'"],
  scriptSrc: ["'self'", 'https://challenges.cloudflare.com'],
  styleSrc: ["'self'", "'unsafe-inline'"],
  imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
  fontSrc: ["'self'", 'data:', 'https:'],
  mediaSrc: ["'self'", 'https:'],
  objectSrc: ["'none'"],
  baseUri: ["'self'"],
  formAction: ["'self'"],
  frameAncestors: ["'none'"],
  childSrc: [
    'https://auth.privy.io',
    'https://verify.walletconnect.com',
    'https://verify.walletconnect.org',
  ],
  frameSrc: [
    'https://auth.privy.io',
    'https://verify.walletconnect.com',
    'https://verify.walletconnect.org',
    'https://challenges.cloudflare.com',
  ],
  connectSrc: ["'self'", 'https:', 'wss:'],
  workerSrc: ["'self'", 'blob:'],
  manifestSrc: ["'self'"],
} satisfies Record<string, string[]>;

/** Hono emits camelCase directives as kebab-case; mirror that for the header string. */
function directiveName(key: string): string {
  return key.replace(/[A-Z]+(?![a-z])|[A-Z]/g, (match, offset) =>
    offset ? `-${match.toLowerCase()}` : match.toLowerCase()
  );
}

export const CONTENT_SECURITY_POLICY = Object.entries(CSP_DIRECTIVES)
  .map(([key, values]) => `${directiveName(key)} ${values.join(' ')}`)
  .join('; ');

export const SECURITY_HEADERS = {
  'content-security-policy': CONTENT_SECURITY_POLICY,
  'cross-origin-opener-policy': 'same-origin-allow-popups',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'strict-transport-security': 'max-age=63072000; includeSubDomains; preload',
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
} as const;
