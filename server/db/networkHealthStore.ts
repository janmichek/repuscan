import { getAddress } from 'viem';
import { z } from 'zod';
import { CHAIN_CATALOG } from '../../shared/chains';
import { networkHealthSchema, type NetworkHealthPayload } from '../../shared/networkHealthSchemas';
import {
  computeNetworkStats,
  volumeBuckets,
  type NetworkStats,
} from '../../src/shared/lib/explorer/data/networkStats';
import type { FeedbackEvent } from '../../src/shared/lib/explorer/data/types';
import { createTtlCache } from '../cache';
import type { Sql } from './client';

/** The analysis needs every row, so a recompute is cached for this long. */
const HEALTH_TTL_MS = 60_000;
const HEALTH_CACHE_ENTRIES = 8;

const rowSchema = z.object({
  chain_id: z.coerce.number().int(),
  token_id: z.union([z.string(), z.number()]).transform(String),
  client_address: z.string(),
  value_scaled: z.coerce.number(),
  tag1: z.string().nullable(),
  tag2: z.string().nullable(),
  revoked: z.boolean(),
  created_at: z.coerce.number().int(),
  agent_name: z.string().nullable(),
  owner: z.string().nullable(),
  agent_wallet: z.string().nullable(),
});

type Row = z.infer<typeof rowSchema>;

const SELECT = `SELECT f.chain_id, f.token_id, f.client_address, f.value_scaled, f.tag1, f.tag2,
    f.revoked, f.created_at, a.name AS agent_name, a.owner, a.agent_wallet
  FROM feedbacks f
  LEFT JOIN agents a ON a.chain_id = f.chain_id AND a.token_id = f.token_id
  WHERE f.chain_id = $1
  ORDER BY f.created_at DESC, f.block_number DESC, f.log_index DESC`;

export type NetworkHealthStore = {
  getHealth(chainId: number): Promise<NetworkHealthPayload | null>;
};

function toRow(row: Row): FeedbackEvent {
  const event: FeedbackEvent = {
    chainId: row.chain_id,
    tokenId: BigInt(row.token_id),
    client: getAddress(row.client_address),
    value: row.value_scaled,
    revoked: row.revoked,
    createdAt: row.created_at,
  };

  if (row.tag1) event.tag1 = row.tag1;

  if (row.tag2) event.tag2 = row.tag2;

  if (row.agent_name) event.agentName = row.agent_name;

  if (row.owner) event.agentOwner = getAddress(row.owner);

  if (row.agent_wallet) event.agentWallet = getAddress(row.agent_wallet);

  return event;
}

/** Bigints do not survive JSON, so agent token ids go out as decimal strings. */
function payloadOf(
  chainId: number,
  stats: NetworkStats,
  rows: FeedbackEvent[]
): NetworkHealthPayload {
  return networkHealthSchema.parse({
    chainId,
    ...stats,
    topAgents: stats.topAgents.map((agent) => ({
      ...agent,
      tokenId: agent.tokenId.toString(),
    })),
    lookalikes: stats.lookalikes.map((group) => ({
      ...group,
      agents: group.agents.map((agent) => ({
        ...agent,
        tokenId: agent.tokenId.toString(),
      })),
    })),
    volume: volumeBuckets(rows),
  });
}

export function createNetworkHealthStore(db: Sql): NetworkHealthStore {
  const cache = createTtlCache<NetworkHealthPayload>(HEALTH_TTL_MS, HEALTH_CACHE_ENTRIES, Date.now);
  /** One read per chain in flight, so concurrent callers share the compute. */
  const pending = new Map<string, Promise<NetworkHealthPayload>>();

  return {
    async getHealth(chainId) {
      if (!CHAIN_CATALOG.some((chain) => chain.chainId === chainId)) return null;

      const key = String(chainId);
      const cached = cache.get(key);

      if (cached) return cached;

      const inFlight = pending.get(key);

      if (inFlight) return inFlight;

      const work = (async () => {
        const rows = z.array(rowSchema).parse(await db.query(SELECT, [chainId]));
        const feedback = rows.map(toRow);
        const health = payloadOf(chainId, computeNetworkStats(feedback), feedback);

        cache.set(key, health);

        return health;
      })();

      pending.set(key, work);

      try {
        return await work;
      } finally {
        pending.delete(key);
      }
    },
  };
}
