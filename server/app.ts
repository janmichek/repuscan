import { Hono } from 'hono';
import { REP_SPEC } from '../shared/reputation';
import { reputationSpecSchema, type AgentPage, type ReputationSpec } from '../shared/schemas';
import type { TtlCache } from './cache';
import { allowReadCors } from './cors';
import { createAgentStore, type AgentStore } from './db/agentStore';
import { createSql, type Sql } from './db/client';
import { createFeedbackStore, type FeedbackStore } from './db/feedbackStore';
import { createNetworkHealthStore, type NetworkHealthStore } from './db/networkHealthStore';
import { createNetworkStore, type NetworkStore } from './db/networkStore';
import { createOwnerStore, type OwnerStore } from './db/ownerStore';
import { createReviewerStore, type ReviewerStore } from './db/reviewerStore';
import { createStarStore, type StarStore } from './db/starStore';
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
import { createSiteRoutes } from './routes/site';
import { createStarRoutes } from './routes/stars';
import { SECURITY_HEADERS } from './securityHeaders';
import { discoveryLinkHeader } from './site/agentSurface';

type AppOptions = {
  agentStore?: AgentStore;
  feedbackStore?: FeedbackStore;
  networkStore?: NetworkStore;
  networkHealthStore?: NetworkHealthStore;
  ownerStore?: OwnerStore;
  reviewerStore?: ReviewerStore;
  starStore?: StarStore;
  reputationSpec?: ReputationSpec;
  relayResponse?: RelayResponse;
  probe?: (raw: string) => Promise<ProbeResult>;
  agentCache?: TtlCache<AgentPage>;
  /** Injected in tests so the relay and probe never touch the system resolver. */
  resolveHost?: HostResolver;
};

/** Applied to every response, static SPA included. `frame-ancestors` also blocks clickjacking. */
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

/** Every API response points at the contract, the docs and the published formula. */
function discoveryHeaders(app: Hono): void {
  const link = discoveryLinkHeader();

  app.use('/api/*', async (c, next) => {
    await next();
    c.header('link', link);
  });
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

function unavailableNetworkHealth(): NetworkHealthStore {
  return { getHealth: unavailable };
}

function unavailableOwners(): OwnerStore {
  return { listOwners: unavailable, listOwnerDirectory: unavailable };
}

function unavailableReviewers(): ReviewerStore {
  return { listReviewers: unavailable };
}

function unavailableStars(): StarStore {
  return { listStars: unavailable, putStar: unavailable, removeStar: unavailable };
}

function defaultStores(): {
  agentStore: AgentStore;
  feedbackStore: FeedbackStore;
  networkStore: NetworkStore;
  networkHealthStore: NetworkHealthStore;
  ownerStore: OwnerStore;
  reviewerStore: ReviewerStore;
  starStore: StarStore;
} {
  const db = openDatabase();

  return db
    ? {
        agentStore: createAgentStore(db),
        feedbackStore: createFeedbackStore(db),
        networkStore: createNetworkStore(db),
        networkHealthStore: createNetworkHealthStore(db),
        ownerStore: createOwnerStore(db),
        reviewerStore: createReviewerStore(db),
        starStore: createStarStore(db),
      }
    : {
        agentStore: unavailableAgents(),
        feedbackStore: unavailableFeedbacks(),
        networkStore: unavailableNetworks(),
        networkHealthStore: unavailableNetworkHealth(),
        ownerStore: unavailableOwners(),
        reviewerStore: unavailableReviewers(),
        starStore: unavailableStars(),
      };
}

/**
 * The caller's fakes win over the production stores; the fallback stores answer
 * 503 when DATABASE_URL is unset.
 */
function resolvedStores(options: AppOptions): ReturnType<typeof defaultStores> {
  const stores = defaultStores();

  return {
    agentStore: options.agentStore ?? stores.agentStore,
    feedbackStore: options.feedbackStore ?? stores.feedbackStore,
    networkStore: options.networkStore ?? stores.networkStore,
    networkHealthStore: options.networkHealthStore ?? stores.networkHealthStore,
    ownerStore: options.ownerStore ?? stores.ownerStore,
    reviewerStore: options.reviewerStore ?? stores.reviewerStore,
    starStore: options.starStore ?? stores.starStore,
  };
}

/**
 * Builds the API with production defaults. Tests pass fakes instead of
 * stubbing the database or the network; the Bun entry adds a TTL cache.
 */
export function createApp(options: AppOptions = {}): Hono {
  const app = new Hono();

  secureHeaders(app);
  allowReadCors(app);
  discoveryHeaders(app);

  const {
    agentStore,
    feedbackStore,
    networkStore,
    networkHealthStore,
    ownerStore,
    reviewerStore,
    starStore,
  } = resolvedStores(options);

  app.route('/', createSiteRoutes());
  app.route('/api', createAgentsRoutes(agentStore, options.agentCache));
  app.route('/api', createFeedbackRoutes(feedbackStore));
  app.route('/api', createNetworksRoutes(networkStore, networkHealthStore));
  app.route('/api', createOwnerRoutes(ownerStore));
  app.route('/api', createReviewerRoutes(reviewerStore));
  app.route('/api', createStarRoutes(starStore));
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
