import { getAddress } from 'viem';
import { z } from 'zod';
import { buildReviewerProfile } from '../../shared/reviewers';
import {
  reviewerPageSchema,
  type ReviewerPagePayload,
  type ReviewerProfilePayload,
  type ReviewerProfileQueryParams,
  type ReviewerQueryParams,
} from '../../shared/schemas';
import type { QueryParam, Sql } from './client';
import { readReviewerProfile } from './reviewerProfileStore';
import { reviewerWhereClause, toReviewerRows } from './reviewerRows';

const DEFAULT_PAGE_SIZE = 25;

const pageRowSchema = z.object({
  address: z.string(),
  reviews: z.coerce.number().int().min(0),
  agents: z.coerce.number().int().min(0),
  chain_ids: z.array(z.coerce.number().int()),
});

const totalRowSchema = z.object({
  total: z.coerce.number().int().min(0),
  reviews: z.coerce.number().int().min(0),
});

const PAGE = `SELECT f.client_address AS address,
    COUNT(*)::int AS reviews,
    COUNT(DISTINCT (f.chain_id, f.token_id))::int AS agents,
    array_agg(DISTINCT f.chain_id) AS chain_ids
  FROM feedbacks f
  %WHERE%
  GROUP BY f.client_address
  ORDER BY COUNT(*) DESC, f.client_address ASC
  LIMIT $%LIMIT% OFFSET $%OFFSET%`;

const TOTAL = `SELECT COUNT(DISTINCT f.client_address)::int AS total,
    COUNT(*)::int AS reviews
  FROM feedbacks f
  %WHERE%`;

const ROWS = `SELECT f.client_address, f.chain_id, f.token_id, f.value_scaled, f.tag1,
    f.revoked, f.created_at
  FROM feedbacks f
  %WHERE% %AND% f.client_address = ANY($%CLIENTS%)
  ORDER BY f.client_address ASC, f.chain_id ASC, f.token_id ASC, f.feedback_index ASC`;

const FLAGGED = `WITH scoped AS (
    SELECT f.client_address, f.chain_id, f.token_id, f.value_scaled, f.tag1,
      f.revoked, f.created_at
    FROM feedbacks f
    %WHERE%
  )
  SELECT client_address, chain_id, token_id, value_scaled, tag1, revoked, created_at
  FROM scoped
  WHERE client_address IN (
    SELECT client_address FROM scoped GROUP BY client_address HAVING COUNT(*) >= 3
  )
  ORDER BY client_address ASC, chain_id ASC, token_id ASC`;

function countFlagged(rows: object[]): number {
  let flagged = 0;

  for (const [client, list] of toReviewerRows(rows)) {
    if (buildReviewerProfile(getAddress(client), list).labels.length > 0) flagged++;
  }

  return flagged;
}

export type ReviewerStore = {
  listReviewers(query: ReviewerQueryParams): Promise<ReviewerPagePayload>;
  getReviewerProfile(
    address: string,
    query: ReviewerProfileQueryParams
  ): Promise<ReviewerProfilePayload>;
};

export function createReviewerStore(db: Sql): ReviewerStore {
  return {
    async listReviewers(query: ReviewerQueryParams): Promise<ReviewerPagePayload> {
      const page = query.page ?? 0;
      const pageSize = query.pageSize ?? DEFAULT_PAGE_SIZE;
      const pageParams: QueryParam[] = [];
      const pageWhere = reviewerWhereClause(query, pageParams);
      const limitAt = pageParams.length + 1;
      const offsetAt = pageParams.length + 2;

      const pageSql = PAGE.replace('%WHERE%', pageWhere)
        .replace('%LIMIT%', String(limitAt))
        .replace('%OFFSET%', String(offsetAt));

      const totalParams: QueryParam[] = [];
      const totalWhere = reviewerWhereClause(query, totalParams);
      const totalSql = TOTAL.replace('%WHERE%', totalWhere);

      const flaggedParams: QueryParam[] = [];
      const flaggedWhere = reviewerWhereClause(query, flaggedParams);
      const flaggedSql = FLAGGED.replace('%WHERE%', flaggedWhere);

      const [pageRows, totalRows, flaggedRows] = await Promise.all([
        db.query(pageSql, [...pageParams, pageSize, page * pageSize]),
        db.query(totalSql, totalParams),
        db.query(flaggedSql, flaggedParams),
      ]);

      const total = totalRowSchema.parse(totalRows[0] ?? { total: 0, reviews: 0 });
      const items = pageRows.map((raw) => pageRowSchema.parse(raw));
      const flagged = countFlagged(flaggedRows);

      if (items.length === 0) {
        return reviewerPageSchema.parse({
          items: [],
          total: total.total,
          reviews: total.reviews,
          flagged,
          hasMore: page * pageSize < total.total,
        });
      }

      const rowParams: QueryParam[] = [];
      const rowWhere = reviewerWhereClause(query, rowParams);
      const clientsAt = rowParams.length + 1;

      const rowSql = ROWS.replace('%WHERE%', rowWhere)
        .replace('%AND%', rowWhere === '' ? 'WHERE' : 'AND')
        .replace('%CLIENTS%', String(clientsAt));

      const rows = await db.query(rowSql, [...rowParams, items.map((item) => item.address)]);

      const grouped = toReviewerRows(rows);

      const itemsWithFlags = items.map((item) => {
        const address = getAddress(item.address);

        const profile = buildReviewerProfile(
          address,
          grouped.get(item.address.toLowerCase()) ?? []
        );

        return {
          address,
          reviews: item.reviews,
          agents: item.agents,
          ratingAverage: profile.ratingAverage,
          chainIds: item.chain_ids.toSorted((left, right) => left - right),
          flags: profile.labels,
        };
      });

      return reviewerPageSchema.parse({
        items: itemsWithFlags,
        total: total.total,
        reviews: total.reviews,
        flagged,
        hasMore: page * pageSize + items.length < total.total,
      });
    },

    getReviewerProfile(address, query) {
      return readReviewerProfile(db, address, query);
    },
  };
}
