import { SITE_ORIGIN } from './origin';

/**
 * `llms.txt` (llmstxt.org): a single page that orients a model before it reads
 * anything else. The browser app is client-rendered, so this file — not the
 * HTML — is the entry point agents can actually parse.
 */
export function llmsTxt(origin = SITE_ORIGIN): string {
  return `# repuscan

> Read-only ERC-8004 agent reputation explorer. repuscan keeps its own index of ERC-8004
> identity and reputation events and publishes the rep-1.0 score, so every number is
> reproducible from on-chain data. 8004scan is used only for side-by-side comparison.

Reads are public JSON over GET: no API key, no login, CORS open to any origin.

## Documents

- [OpenAPI 3.1 document](${origin}/openapi.json): every endpoint, parameter and response schema.
- [rep-1.0 specification](${origin}/api/reputation/spec): the published formula as JSON.
- [Full agent guide](${origin}/llms-full.txt): endpoints, parameters, limits, error shapes.
- [Docs page](${origin}/docs): formula, calibration and glossary (browser-rendered).

## API

- [Agent roster](${origin}/api/agents): ranked agents; q, chain, env, sort, order, page, pageSize, ratedOnly, ids.
- [Agent detail](${origin}/api/agents/{chainId}/{tokenId}): identity, metadata, feedback and tag scales.
- [Agent reputation](${origin}/api/agents/{chainId}/{tokenId}/reputation): rep-1.0 report with contentHash.
- [Networks](${origin}/api/networks): every indexed chain with its totals.
- [Network stats](${origin}/api/networks/{chainId}/stats): agents, rated agents, feedback, 30-day activity.
- [Feedback](${origin}/api/feedbacks): feedback rows; env, chain, page, pageSize, sort, order.
- [Owners](${origin}/api/owners/directory): owner directory; env, chain, page, pageSize.
- [Reviewers](${origin}/api/reviewers): reviewer leaderboard; env, chain, page, pageSize.

## Notes

- rep-1.0 scores are 0-100; \`unrated\` rows have no feedback and always sort last.
- \`pageSize\` is capped at 100. Paging is offset-based and reports \`total\` and \`hasMore\`.
- Errors are JSON: \`{ "error": "..." }\` with a 4xx or 5xx status.
- Writing stars needs a signed-in wallet; the read API above does not.
`;
}
