import { SITE_ORIGIN } from './origin';

const SCORE_FIELDS = `## Reading a rep-1.0 score

- \`score\` — 0-100, the published rep-1.0 estimate. Higher is better.
- \`ciLow\` / \`ciHigh\` — the confidence interval around \`score\`.
- \`confidence\` — \`low\`, \`medium\` or \`high\`; wider intervals and fewer wallets read lower.
- \`unrated\` — true when the agent has no feedback; these rows always sort last and have a null score.
- \`rawAverage\` — unweighted mean feedback value, kept for transparency.
- \`ratedRows\`, \`uniqueWallets\`, \`feedbackCount\` — the evidence behind the score.
- \`formulaVersion\` — the scoring version that produced the row (currently \`rep-1.0\`).

Self-reviews from the agent's own owner or agent wallet are excluded, and each wallet
counts once, so the score cannot be inflated by one address. The canonical description
and content hash are at \`/api/reputation/spec\`.`;

const ENDPOINTS = `## Endpoints

### GET /api/agents

Ranked agent roster.

Query parameters:
- \`q\` — free text, 1-200 characters.
- \`chain\` — chain id (for example 1, 8453, 84532).
- \`env\` — \`mainnet\` or \`testnet\`.
- \`sort\` — \`registered\`, \`score\`, \`feedback\` or \`tokenId\`.
- \`order\` — \`asc\` or \`desc\`.
- \`page\` — 0-10000.
- \`pageSize\` — 1-100.
- \`ratedOnly\` — \`true\` to drop agents without a score.
- \`ids\` — comma-separated \`chainId:tokenId\` pairs, up to 4000 characters.

Response: \`{ "items": [...], "total": 146737, "hasMore": true }\`.

### GET /api/agents/{chainId}/{tokenId}

One indexed agent: identity, metadata, feedback rows and tag scales. 404 with
\`{ "error": "Agent not indexed" }\` when the pair is unknown.

### GET /api/agents/{chainId}/{tokenId}/reputation

The same rep-1.0 report the UI shows, plus the canonical content hash.

### GET /api/feedbacks

Feedback rows. Query: \`env\`, \`chain\`, \`page\`, \`pageSize\`, \`sort\`
(\`network\`, \`agent\`, \`reviewer\`, \`value\`, \`when\`), \`order\`.

### GET /api/owners and /api/owners/directory

Owner totals, then the paged owner directory. Both accept \`env\` and \`chain\`;
\`/api/owners\` also accepts \`window\`, and only \`/api/owners/directory\` accepts
\`page\` and \`pageSize\`.

### GET /api/reviewers

Reviewer leaderboard. Query: \`env\`, \`chain\`, \`page\`, \`pageSize\`.

### GET /api/networks, /api/networks/{chainId}/stats, /api/networks/{chainId}/health

Network totals, one chain's stats, and the indexer's health for that chain.

### GET /api/reputation/spec

The published formula: scales, weights, exclusions and the content hash.

### GET /api/stars/{address}

The star list for one wallet. Writing stars uses PUT or DELETE with no token:
the address in the path is the only proof of ownership, a deliberate choice
while stars never feed rep-1.0 (ADR 0007). The write routes are excluded from
CORS.`;

const OPERATIONS = `## Pagination, caching and errors

- Paging is offset-based: \`page\` is zero-indexed and \`pageSize\` is capped at 100,
  or 250 for \`/api/feedbacks\`. Rows are ordered by the requested \`sort\`, so paging
  is stable within one page size.
- List responses carry \`cache-control: public, s-maxage=60, max-age=10, stale-while-revalidate=300\`;
  the agent roster and agent detail use 120 seconds at the CDN and 30 in the browser,
  and the reputation spec is cached for a day at the CDN.
- 400 — \`{ "error": "Invalid agent query" }\` when a parameter fails validation.
- 404 — \`{ "error": "Agent not indexed" }\` for an unknown agent.
- 503 — the index is unavailable (the deployment has no database or is mid-migration).
- CORS: any origin may call GET, HEAD and OPTIONS on \`/api/*\`. \`Link\` is exposed.
- Every \`/api/*\` response sends \`Link\` headers naming the OpenAPI document, the docs
  page and the reputation spec.

## Politeness

No rate limit is enforced today, so be a good citizen: request \`pageSize=100\` and keep
concurrency low. The HTML app is client-rendered; read \`/api/*\` rather than crawling
pages.

## Discovery

- \`/llms.txt\` — this overview.
- \`/openapi.json\` — the full contract.
- \`/sitemap.xml\` — human pages worth indexing.
- \`/robots.txt\` — crawl policy.`;

/** The long-form companion to `llms.txt`: enough detail to use the API without the docs page. */
export function llmsFullTxt(origin = SITE_ORIGIN): string {
  return `# repuscan agent guide

repuscan is a read-only ERC-8004 agent reputation explorer. It indexes ERC-8004 identity
and reputation events per chain, materialises the published rep-1.0 score, and exposes
the result as JSON. Base URL: ${origin}

${SCORE_FIELDS}

${ENDPOINTS}

${OPERATIONS}
`;
}
