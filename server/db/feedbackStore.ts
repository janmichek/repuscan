import { z } from 'zod';
import {
  feedbackPageSchema,
  type FeedbackEventRow,
  type FeedbackPagePayload,
  type FeedbackQueryParams,
} from '../../shared/schemas';
import { createTtlCache } from '../cache';
import type { QueryParam, Sql } from './client';
import { feedRowSchema } from './rowSchemas';
import { chainScope } from './queryScope';

const TOTAL_TTL_MS = 60_000;
const TOTAL_CACHE_ENTRIES = 64;

const rowSchema = feedRowSchema.extend({
  feedback_index: z.coerce.number().int().min(0),
  endpoint: z.string().nullable(),
  feedback_uri: z.string().nullable(),
  tx_hash: z.string(),
});

type Row = z.infer<typeof rowSchema>;

const totalRowSchema = z.object({
  total: z.coerce.number().int().min(0),
  agents: z.coerce.number().int().min(0),
  reviewers: z.coerce.number().int().min(0),
});

const SELECT = `SELECT f.chain_id, f.token_id, f.client_address, f.feedback_index, f.value_scaled,
    f.tag1, f.tag2, f.endpoint, f.feedback_uri, f.revoked, f.created_at, f.tx_hash,
    a.name AS agent_name, a.image_url AS agent_image_url, a.agent_uri, a.owner, a.agent_wallet
  FROM feedbacks f
  LEFT JOIN agents a ON a.chain_id = f.chain_id AND a.token_id = f.token_id`;

const ORDER = 'f.created_at DESC, f.block_number DESC, f.log_index DESC, f.chain_id DESC';

const TOTAL = `SELECT COUNT(*)::int AS total,
    COUNT(DISTINCT (f.chain_id, f.token_id))::int AS agents,
    COUNT(DISTINCT f.client_address)::int AS reviewers
  FROM feedbacks f
  %WHERE%`;

const SORT_COLUMNS: Record<NonNullable<FeedbackQueryParams['sort']>, string> = {
  network: 'f.chain_id',
  agent: 'a.name',
  reviewer: 'f.client_address',
  value: 'f.value_scaled',
  when: 'f.created_at',
};

/** The requested sort first, then the newest-first tiebreak that keeps pages stable. */
function orderClause(query: FeedbackQueryParams): string {
  if (!query.sort) return `ORDER BY ${ORDER}`;

  const dir = query.order === 'asc' ? 'ASC' : 'DESC';
  const column = SORT_COLUMNS[query.sort];
  const nulls = query.sort === 'agent' ? ' NULLS LAST' : '';

  return `ORDER BY ${column} ${dir}${nulls}, ${ORDER}`;
}

export type FeedbackStore = {
  listFeedback(query: FeedbackQueryParams): Promise<FeedbackPagePayload>;
};

function eventOf(row: Row): FeedbackEventRow {
  const item: FeedbackEventRow = {
    chainId: row.chain_id,
    tokenId: row.token_id,
    client: row.client_address,
    index: row.feedback_index,
    value: row.value_scaled,
    revoked: row.revoked,
    createdAt: row.created_at,
    txHash: row.tx_hash,
  };

  if (row.tag1) item.tag1 = row.tag1;

  if (row.tag2) item.tag2 = row.tag2;

  if (row.endpoint) item.endpoint = row.endpoint;

  if (row.feedback_uri) item.feedbackURI = row.feedback_uri;

  if (row.agent_name) item.agentName = row.agent_name;

  if (row.agent_image_url) item.agentImageUrl = row.agent_image_url;

  if (row.agent_uri) item.agentUri = row.agent_uri;

  if (row.owner) item.agentOwner = row.owner;

  if (row.agent_wallet) item.agentWallet = row.agent_wallet;

  return item;
}

function whereClause(query: FeedbackQueryParams, params: QueryParam[]): string {
  const clauses = chainScope(query, 'f.chain_id', params);

  if (query.client) {
    clauses.push(`lower(f.client_address) = $${params.length + 1}`);
    params.push(query.client.toLowerCase());
  }

  return clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
}

/** Totals depend on the scope filters only, never on the page, sort or order. */
function totalsKey(query: FeedbackQueryParams): string {
  return JSON.stringify({
    env: query.env ?? null,
    chain: query.chain ?? null,
    client: query.client?.toLowerCase() ?? null,
  });
}

export function createFeedbackStore(db: Sql): FeedbackStore {
  const totalsCache = createTtlCache<z.infer<typeof totalRowSchema>>(
    TOTAL_TTL_MS,
    TOTAL_CACHE_ENTRIES,
    Date.now
  );

  return {
    async listFeedback(query: FeedbackQueryParams): Promise<FeedbackPagePayload> {
      const page = query.page ?? 0;
      const pageSize = query.pageSize ?? 100;
      const pageParams: QueryParam[] = [];
      const pageWhere = whereClause(query, pageParams);
      const limit = pageParams.length + 1;
      const offset = pageParams.length + 2;
      const totalParams: QueryParam[] = [];
      const totalWhere = whereClause(query, totalParams);
      const key = totalsKey(query);
      const cachedTotals = totalsCache.get(key);

      const pageRequest = db.query(
        `${SELECT} ${pageWhere} ${orderClause(query)} LIMIT $${limit} OFFSET $${offset}`,
        [...pageParams, pageSize + 1, page * pageSize]
      );

      const totalRequest = cachedTotals
        ? Promise.resolve(cachedTotals)
        : db.query(TOTAL.replace('%WHERE%', totalWhere), totalParams).then((rows) => {
            const totals = totalRowSchema.parse(rows[0] ?? { total: 0, agents: 0, reviewers: 0 });

            totalsCache.set(key, totals);

            return totals;
          });

      const [rows, total] = await Promise.all([pageRequest, totalRequest]);

      const items = rows.slice(0, pageSize).map((row) => eventOf(rowSchema.parse(row)));

      return feedbackPageSchema.parse({
        items,
        hasMore: rows.length > pageSize,
        total: total.total,
        agents: total.agents,
        reviewers: total.reviewers,
      });
    },
  };
}
