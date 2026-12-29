import { getAddress } from 'viem';
import { activityOfRows, buildReviewerProfile, type ReviewerRow } from '../../shared/reviewers';
import {
  reviewerProfileSchema,
  type ReviewerProfilePayload,
  type ReviewerProfileQueryParams,
} from '../../shared/schemas';
import type { QueryParam, Sql } from './client';
import { reviewerWhereClause, toReviewerRows } from './reviewerRows';

const PROFILE_ROWS = `SELECT f.client_address, f.chain_id, f.token_id, f.value_scaled, f.tag1,
    f.revoked, f.created_at, a.name AS agent_name, a.image_url AS agent_image_url,
    a.agent_uri AS agent_uri
  FROM feedbacks f
  LEFT JOIN agents a ON a.chain_id = f.chain_id AND a.token_id = f.token_id
  %WHERE% %AND% lower(f.client_address) = lower($%ADDRESS%)
  ORDER BY f.created_at DESC, f.block_number DESC, f.log_index DESC`;

function profilePayload(address: string, rows: readonly ReviewerRow[]): ReviewerProfilePayload {
  const profile = buildReviewerProfile(getAddress(address), rows);

  return reviewerProfileSchema.parse({
    ...profile,
    perAgent: profile.perAgent.map((share) => ({
      ...share,
      tokenId: share.tokenId.toString(),
    })),
    activity: activityOfRows(rows),
  });
}

export async function readReviewerProfile(
  db: Sql,
  address: string,
  query: ReviewerProfileQueryParams
): Promise<ReviewerProfilePayload> {
  const params: QueryParam[] = [];
  const where = reviewerWhereClause(query, params);
  const addressAt = params.length + 1;

  params.push(address);

  const sql = PROFILE_ROWS.replace('%WHERE%', where)
    .replace('%AND%', where === '' ? 'WHERE' : 'AND')
    .replace('%ADDRESS%', String(addressAt));

  const raw = await db.query(sql, params);
  const rows = toReviewerRows(raw).get(address.toLowerCase()) ?? [];

  return profilePayload(address, rows);
}
