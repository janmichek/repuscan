import { Hono } from 'hono';
import { REP_SPEC } from '../shared/reputation';
import { reputationSpecSchema, type AgentPage, type ReputationSpec } from '../shared/schemas';
import type { TtlCache } from './cache';
import { createAgentStore, type AgentStore } from './db/agentStore';
import { createSql, type Sql } from './db/client';
import { createFeedbackStore, type FeedbackStore } from './db/feedbackStore';
import { createNetworkStore, type NetworkStore } from './db/networkStore';
import { createOwnerStore, type OwnerStore } from './db/ownerStore';
import { createReviewerStore, type ReviewerStore } from './db/reviewerStore';
import type { HostResolver } from './dnsGuard';
import { relayResponse as defaultRelayResponse } from './fetchJson';
import { probeUrl as defaultProbeUrl, type ProbeResult } from './probe';
import { createAgentsRoutes } from './routes/agents';
import { createFeedbackRoutes } from './routes/feedbacks';
import { createNetworksRoutes } from './routes/networks';
import { createOwnerRoutes } from './routes/owners';
import { createProbeRoutes } from './routes/probe';
import { createRelayRoutes, type RelayResponse } from './routes/relay';
import { createReputationRoutes } from './routes/reputation';
import { createReviewerRoutes } from './routes/reviewers';

type AppOptions = {
  agentStore?: AgentStore;
  feedbackStore?: FeedbackStore;
  networkStore?: NetworkStore;
  ownerStore?: OwnerStore;
  reviewerStore?: ReviewerStore;
  reputationSpec?: ReputationSpec;
  relayResponse?: RelayResponse;
  probe?: (raw: string) => Promise<ProbeResult>;
  agentCache?: TtlCache<AgentPage>;
  /** Injected in tests so the relay and probe never touch the system resolver. */
  resolveHost?: HostResolver;
};

/** Applied to every response, static SPA included. `frame-ancestors` also blocks clickjacking. */
const SECURITY_HEADERS = {
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'content-security-policy': "frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
} as const;

function secureHeaders(app: Hono): void {
  app.use('*', async (c, next) => {
    await next();

    for (const [name, value] of Object.entries(SECURITY_HEADERS)) c.res.headers.set(name, value);
  });
}

function openDatabase(): Sql | null {
  const url = process.env['DATABASE_URL']?.trim();

  return url ? createSql(url) : null;
}

const UNAVAILABLE = 'DATABASE_URL is not set';

function unavailable(): Promise<never> {
  return Promise.reject(new Error(UNAVAILABLE));
}

function unavailableAgents(): AgentStore {
  return {
    listAgents: unavailable,
    getAgentDetail: unavailable,
    getAgentReputation: unavailable,
  };
}

function unavailableFeedbacks(): FeedbackStore {
  return { listFeedback: unavailable };
}

function unavailableNetworks(): NetworkStore {
  return {
    listNetworks: unavailable,
    getNetworkStats: unavailable,
  };
}

function unavailableOwners(): OwnerStore {
  return { listOwners: unavailable, listOwnerDirectory: unavailable };
}

function unavailableReviewers(): ReviewerStore {
  return { listReviewers: unavailable };
}

function defaultStores(): {
  agentStore: AgentStore;
  feedbackStore: FeedbackStore;
  networkStore: NetworkStore;
  ownerStore: OwnerStore;
  reviewerStore: ReviewerStore;
} {
  const db = openDatabase();

  return db
    ? {
        agentStore: createAgentStore(db),
        feedbackStore: createFeedbackStore(db),
        networkStore: createNetworkStore(db),
        ownerStore: createOwnerStore(db),
        reviewerStore: createReviewerStore(db),
      }
    : {
        agentStore: unavailableAgents(),
        feedbackStore: unavailableFeedbacks(),
        networkStore: unavailableNetworks(),
        ownerStore: unavailableOwners(),
        reviewerStore: unavailableReviewers(),
      };
}

/**
 * Builds the API with production defaults. Tests pass fakes instead of
 * stubbing the database or the network; the Bun entry adds a TTL cache.
 */
export function createApp(options: AppOptions = {}): Hono {
  const app = new Hono();
  secureHeaders(app);

  const stores = defaultStores();
  const agentStore = options.agentStore ?? stores.agentStore;
  const feedbackStore = options.feedbackStore ?? stores.feedbackStore;
  const networkStore = options.networkStore ?? stores.networkStore;
  const ownerStore = options.ownerStore ?? stores.ownerStore;
  const reviewerStore = options.reviewerStore ?? stores.reviewerStore;

  app.route('/api', createAgentsRoutes(agentStore, options.agentCache));
  app.route('/api', createFeedbackRoutes(feedbackStore));
  app.route('/api', createNetworksRoutes(networkStore));
  app.route('/api', createOwnerRoutes(ownerStore));
  app.route('/api', createReviewerRoutes(reviewerStore));
  app.route(
    '/api',
    createReputationRoutes(options.reputationSpec ?? reputationSpecSchema.parse(REP_SPEC))
  );

  const relayResponse =
    options.relayResponse ?? ((raw: string) => defaultRelayResponse(raw, options.resolveHost));

  const probe = options.probe ?? ((raw: string) => defaultProbeUrl(raw, options.resolveHost));

  app.route('/api', createRelayRoutes(relayResponse));
  app.route('/api', createProbeRoutes(probe));

  return app;
}
