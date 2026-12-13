import { createPublicClient, http } from 'viem';
import { CHAIN_CATALOG, type ChainRecord } from '../../shared/chains';
import { viemChainFor } from '../../shared/viemChains';
import { createSql, WORKER_POOL } from '../db/client';
import { createIndexerStore } from '../db/indexerStore';
import { createMetadataStore } from '../db/metadataStore';
import { migrateFromDisk } from '../db/migrations';
import { createScorerStore } from '../db/scorerStore';
import { runMetadataBatch } from './metadataWorker';
import { runBounded } from './pool';
import { orderedChains } from './runner';
import { runScorer } from './scorer';
import { syncChain } from './syncChain';
import type { ChainRpc } from './types';

const databaseUrl = process.env['DATABASE_URL'];

if (!databaseUrl) {
  console.error('DATABASE_URL is required');
  process.exit(1);
}

function rpcFor(record: ChainRecord): ChainRpc {
  const url =
    process.env[`INDEXER_RPC_URL_${record.chainId}`]?.trim() ||
    record.defaultLogsRpcUrl ||
    record.defaultRpcUrl;

  const client = createPublicClient({
    chain: viemChainFor(record.chainId),
    transport: http(url, { timeout: 10_000, retryCount: 2, retryDelay: 500 }),
  });

  return {
    getBlockNumber: () => client.getBlockNumber(),
    async getBlock(blockNumber) {
      const block = await client.getBlock({ blockNumber });

      return { number: block.number, hash: block.hash, timestamp: block.timestamp };
    },
    async getLogs({ address, fromBlock, toBlock }) {
      const logs = await client.getLogs({ address: [...address], fromBlock, toBlock });

      const mapped = [];

      for (const log of logs) {
        const topic = log.topics[0];

        if (!topic) continue;

        const raw = {
          data: log.data,
          topics: log.topics,
          blockNumber: log.blockNumber,
          logIndex: log.logIndex,
          transactionHash: log.transactionHash,
        };

        if (log.blockTimestamp) mapped.push({ ...raw, blockTimestamp: log.blockTimestamp });
        else mapped.push(raw);
      }

      return mapped;
    },
  };
}

const once = process.argv.includes('--once');
const pollMs = Number(process.env['INDEXER_POLL_MS'] ?? 5_000);
const derivedPollMs = Number(process.env['INDEXER_DERIVED_POLL_MS'] ?? 30_000);
const chainConcurrency = Number(process.env['INDEXER_CHAIN_CONCURRENCY'] ?? 12);
const maxChunks = Number(process.env['INDEXER_MAX_CHUNKS'] ?? 200);

const skipDerived =
  process.env['INDEXER_SKIP_DERIVED'] === '1' || process.env['INDEXER_SKIP_DERIVED'] === 'true';

/** Per-chain log range override for RPCs that tolerate wider scans than the catalog. */
function withLogRangeOverride(record: ChainRecord): ChainRecord {
  const raw = process.env[`INDEXER_LOG_RANGE_${record.chainId}`];

  if (!raw) return record;
  const logRange = BigInt(raw);

  return { ...record, logRange, logsLogRange: logRange };
}

const chains = orderedChains(
  CHAIN_CATALOG,
  process.env['INDEXER_CHAINS'],
  process.env['INDEXER_PRIMARY_CHAINS']
).map(withLogRangeOverride);

const dbPool = Number(process.env['INDEXER_DB_POOL'] ?? WORKER_POOL);
const db = createSql(databaseUrl, dbPool);

await migrateFromDisk(db);

const indexerStore = createIndexerStore(db);
const metadataStore = createMetadataStore(db);
const scorerStore = createScorerStore(db);
const clients = new Map(chains.map((chain) => [chain.chainId, rpcFor(chain)]));
const lifecycle = { running: true };

function stop(): void {
  lifecycle.running = false;
  console.log('indexer stopping after the current pass');
}

process.on('SIGINT', stop);

process.on('SIGTERM', stop);

/** A hung RPC call must not freeze the whole pass; each chain gets its own budget. */
const chainTimeoutMs = Number(process.env['INDEXER_CHAIN_TIMEOUT_MS'] ?? 600_000);

/** Races the chain pass against its budget and always clears the timer. */
async function withChainDeadline<T>(work: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;

  try {
    return await Promise.race([
      work,
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error(`sync timed out after ${chainTimeoutMs}ms`)),
          chainTimeoutMs
        );
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

async function syncAll(): Promise<void> {
  await runBounded(chains, chainConcurrency, async (chain) => {
    const rpc = clients.get(chain.chainId);

    if (!rpc) return;

    try {
      const result = await withChainDeadline(
        syncChain({
          chain,
          rpc,
          store: indexerStore,
          log: console.log,
          maxChunks,
        })
      );

      console.log(
        `${chain.slug}: ${result.indexedTo}/${result.safeHead} in ${result.chunks} chunk(s)${result.rewound ? ' after reorg' : ''}`
      );
    } catch (error) {
      console.error(`${chain.slug}: ${error instanceof Error ? error.message : 'sync failed'}`);
    }
  });
}

async function refreshDerived(): Promise<void> {
  const now = Math.floor(Date.now() / 1000);
  const metadata = await runMetadataBatch({ store: metadataStore, now });
  const scored = await runScorer({ store: scorerStore, now });

  console.log(
    `metadata ${metadata.saved}/${metadata.pending} saved; scores ${scored.agents} dirty + ${scored.stale} stale`
  );
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Chain syncing and derived refresh run independently so a slow backfill cannot starve metadata or scores. */
async function syncLoop(): Promise<void> {
  do {
    await syncAll();

    if (once) return;
    await sleep(pollMs);
  } while (lifecycle.running);
}

async function derivedLoop(): Promise<void> {
  do {
    try {
      await refreshDerived();
    } catch (error) {
      console.error(
        `derived refresh failed: ${error instanceof Error ? error.message : 'unknown error'}`
      );
    }

    if (once) return;
    await sleep(derivedPollMs);
  } while (lifecycle.running);
}

await Promise.all(skipDerived ? [syncLoop()] : [syncLoop(), derivedLoop()]);

await db.close();
