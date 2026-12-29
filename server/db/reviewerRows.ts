import { getAddress } from 'viem';
import { z } from 'zod';
import type { ReviewerRow } from '../../shared/reviewers';
import type { QueryParam } from './client';
import { chainScope } from './queryScope';

const feedbackRowSchema = z.object({
  client_address: z.string(),
  chain_id: z.coerce.number().int(),
  token_id: z.union([z.string(), z.number()]).transform(String),
  value_scaled: z.coerce.number(),
  tag1: z.string().nullable(),
  revoked: z.boolean(),
  created_at: z.coerce.number().int(),
  agent_name: z.string().nullable().optional(),
  agent_image_url: z.string().nullable().optional(),
  agent_uri: z.string().nullable().optional(),
});

export function reviewerWhereClause(
  query: { env?: 'mainnet' | 'testnet' | undefined; chain?: number | undefined },
  params: QueryParam[]
): string {
  const clauses = chainScope(query, 'f.chain_id', params);

  return clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
}

export function toReviewerRows(rows: object[]): Map<string, ReviewerRow[]> {
  const grouped = new Map<string, ReviewerRow[]>();

  for (const raw of rows) {
    const row = feedbackRowSchema.parse(raw);
    const key = row.client_address.toLowerCase();
    const list = grouped.get(key) ?? [];

    const reviewerRow: ReviewerRow = {
      client: getAddress(row.client_address),
      tokenId: BigInt(row.token_id),
      chainId: row.chain_id,
      value: row.value_scaled,
      revoked: row.revoked,
      createdAt: row.created_at,
    };

    if (row.tag1) reviewerRow.tag1 = row.tag1;

    if (row.agent_name) reviewerRow.agentName = row.agent_name;

    if (row.agent_image_url) reviewerRow.agentImageUrl = row.agent_image_url;

    if (row.agent_uri) reviewerRow.agentUri = row.agent_uri;

    list.push(reviewerRow);
    grouped.set(key, list);
  }

  return grouped;
}
