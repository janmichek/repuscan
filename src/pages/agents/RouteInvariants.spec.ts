/**
 * Route invariants: every subpage must render the shell, keep the topbar nav
 * honest and stay usable with no data from the API or the chain. The matrix
 * pins each route; the seeded random layer and the walk prove the same
 * invariants hold for arbitrary chains, agents and link orders. A failing
 * random step prints its seed; replay it with
 * `INVARIANT_SEED=<seed> bun run test:e2e`.
 */
import { expect, test, type Page } from '@playwright/test';
import { CHAIN_CATALOG } from '@shared/chains';

const ADDRESS = '0x1111111111111111111111111111111111111111';

const NAV_SECTIONS = new Set(['agents', 'owners', 'reviewers', 'feedbacks', 'network', 'docs']);

const HEX_DIGITS = '0123456789abcdef'.split('');

type Subpage = {
  name: string;
  path: string;
  /** Topbar section that must be current, or null for routes outside the nav. */
  section: string | null;
  /** The catch-all route is the only subpage allowed to render not-found. */
  notFound?: boolean;
  /** Environment stored before the first navigation; defaults to the app's own. */
  env?: 'mainnet' | 'testnet';
};

const SUBPAGES: Subpage[] = [
  { name: 'agents across every network', path: '/agents/all', section: 'agents' },
  { name: 'agents on Base', path: '/agents/base', section: 'agents' },
  { name: 'agent #1 on Base', path: '/agents/base/1', section: 'agents' },
  {
    name: 'agents on Ethereum Sepolia',
    path: '/agents/sepolia',
    section: 'agents',
    env: 'testnet',
  },
  {
    name: 'agent #1 on Base Sepolia',
    path: '/agents/base-sepolia/1',
    section: 'agents',
    env: 'testnet',
  },
  {
    name: 'feedback #0 for agent #1 on Base',
    path: '/feedbacks/base/1/0',
    section: 'feedbacks',
  },
  { name: 'owners across every network', path: '/owners/all', section: 'owners' },
  { name: 'owners on Ethereum', path: '/owners/ethereum', section: 'owners' },
  {
    name: `owner ${shortAddress(ADDRESS)} on Ethereum`,
    path: `/owners/ethereum/${ADDRESS}`,
    section: 'owners',
  },
  {
    name: `owner ${shortAddress(ADDRESS)} across every network`,
    path: `/owners/all/${ADDRESS}`,
    section: 'owners',
  },
  { name: 'reviewers across every network', path: '/reviewers/all', section: 'reviewers' },
  { name: 'reviewers on Base', path: '/reviewers/base', section: 'reviewers' },
  {
    name: `reviewer ${shortAddress(ADDRESS)} on Base`,
    path: `/reviewers/base/${ADDRESS}`,
    section: 'reviewers',
  },
  { name: 'feedbacks across every network', path: '/feedbacks/all', section: 'feedbacks' },
  { name: 'feedbacks on Base', path: '/feedbacks/base', section: 'feedbacks' },
  { name: 'network health on Base', path: '/network/base', section: 'network' },
  { name: 'docs', path: '/docs', section: 'docs' },
  { name: 'starred', path: '/starred', section: null },
  { name: 'scan fallback', path: '/scan/8453/1', section: null },
  { name: 'unknown path', path: '/definitely-not-a-page', section: null, notFound: true },
];

const GUARDS = [
  { path: '/', lands: '/agents/all' },
  { path: '/agents/not-a-chain', lands: '/agents/all' },
  { path: '/agents/not-a-chain/1', lands: '/agents/all' },
  { path: '/owners/not-a-chain', lands: '/owners/all' },
  { path: '/owners/not-a-chain/0x1111111111111111111111111111111111111111', lands: '/owners/all' },
  { path: '/reviewers/not-a-chain', lands: '/reviewers/all' },
  { path: '/feedbacks/not-a-chain', lands: '/feedbacks/all' },
  { path: '/network/not-a-chain', lands: '/agents/all' },
];

// --- Seeded randomness -------------------------------------------------------
// The seed is random per run unless INVARIANT_SEED pins it. It is resolved
// inside the worker and printed in every random step, so a failure is
// reproducible without making test titles depend on the process that made them.

function seedFromEnv(): number {
  const raw = process.env['INVARIANT_SEED'];

  if (raw === undefined) return Date.now() >>> 0;

  const parsed = Number(raw);

  if (!Number.isInteger(parsed) || parsed < 0) {
    throw new Error(`INVARIANT_SEED must be a non-negative integer, got "${raw}"`);
  }

  return parsed >>> 0;
}

/** Small deterministic PRNG: the same seed replays the same subpages. */
function mulberry32(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;

    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
}

function pick<T>(items: readonly T[], source: () => number): T {
  const item = items[Math.floor(source() * items.length)];

  if (item === undefined) throw new Error('cannot pick from an empty list');

  return item;
}

function randomAddress(source: () => number): string {
  let address = '0x';

  for (let index = 0; index < 40; index++) address += pick(HEX_DIGITS, source);

  return address;
}

function shortAddress(address: string): string {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

function agentPathLabel(
  id: string | undefined,
  index: string | undefined,
  chainName: string
): string {
  if (id === undefined) return `agents on ${chainName}`;

  if (index !== undefined) return `feedback #${index} for agent #${id} on ${chainName}`;

  return `agent #${id} on ${chainName}`;
}

/** Readable label for a route, so test titles read like sentences, not URLs. */
function humanizePath(path: string, chainName: string): string {
  const segments = path.split('/');
  const section = segments[1] ?? '';
  const id = segments[3];
  const index = segments[5];

  switch (section) {
    case 'agents':
      return agentPathLabel(id, index, chainName);

    case 'owners': {
      if (id === undefined) return `owners on ${chainName}`;

      return `owner ${shortAddress(id)} on ${chainName}`;
    }

    case 'reviewers': {
      if (id === undefined) return `reviewers on ${chainName}`;

      return `reviewer ${shortAddress(id)} on ${chainName}`;
    }

    case 'feedbacks': {
      if (id === undefined) return `feedbacks on ${chainName}`;

      return `feedback #${segments[4]} for agent #${id} on ${chainName}`;
    }

    case 'network':
      return `network health on ${chainName}`;
  }

  return path;
}

/** Every route shape the app exposes under a chain scope, for one chain. */
function randomRoutePool(slug: string, source: () => number) {
  const token = String(1 + Math.floor(source() * 500));
  const feedback = Math.floor(source() * 5);
  const address = randomAddress(source);

  return [
    { section: 'agents', path: `/agents/${slug}` },
    { section: 'agents', path: `/agents/${slug}/${token}` },
    { section: 'feedbacks', path: `/feedbacks/${slug}/${token}/${feedback}` },
    { section: 'owners', path: `/owners/${slug}` },
    { section: 'owners', path: `/owners/${slug}/${address}` },
    { section: 'reviewers', path: `/reviewers/${slug}` },
    { section: 'reviewers', path: `/reviewers/${slug}/${address}` },
    { section: 'feedbacks', path: `/feedbacks/${slug}` },
    { section: 'network', path: `/network/${slug}` },
  ];
}

function randomSubpage(index: number, source: () => number): Subpage {
  const chain = pick(CHAIN_CATALOG, source);
  const { section, path } = pick(randomRoutePool(chain.slug, source), source);

  return {
    name: `random #${index + 1}: ${humanizePath(path, chain.name)}`,
    path,
    section,
    env: chain.testnet ? 'testnet' : 'mainnet',
  };
}

// --- Shared invariants -------------------------------------------------------

/**
 * Every subpage renders against the same stub: the explorer API answers 503
 * and every external host answers 500, so a route must stay usable with no
 * data and no live chain instead of depending on the internet.
 */
async function stubDataSources(page: Page) {
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());

    if (url.pathname.startsWith('/api/')) {
      return route.fulfill({ status: 503, json: { error: 'invariant stub' } });
    }

    if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') return route.continue();

    return route.fulfill({ status: 500, json: { error: 'invariant stub' } });
  });
}

function collectPageErrors(page: Page): string[] {
  const errors: string[] = [];

  page.on('pageerror', (error) => errors.push(error.message));

  return errors;
}

async function preparePage(page: Page, subpage: Subpage) {
  if (subpage.env) {
    await page.addInitScript((env) => localStorage.setItem('repuscan:env', env), subpage.env);
  }
}

async function expectUsableShell(page: Page) {
  await expect(page.locator('header.topbar')).toBeVisible();
  await expect(page.locator('nav.nav')).toBeVisible();
  await expect(page.locator('main')).toBeVisible();
  // A crash or an empty outlet is the failure this invariant exists to catch.
  await expect(page.locator('main')).not.toHaveText(/^\s*$/);
}

async function expectNoCrash(page: Page) {
  await expect(page.getByRole('heading', { name: 'This page could not load' })).toHaveCount(0);
}

async function expectNavSection(page: Page, section: string | null) {
  const current = page.locator('nav.nav [aria-current="page"]');

  if (section) {
    await expect(current).toHaveCount(1);
    await expect(current).toHaveAttribute('data-section', section);
  } else {
    await expect(current).toHaveCount(0);
  }
}

async function expectEnvironment(page: Page, subpage: Subpage) {
  const env = subpage.env ?? 'mainnet';
  const label = env === 'testnet' ? 'Testnet' : 'Mainnet';
  const scope = page.locator('header.topbar .scope-env');

  // Detail and non-agent routes show the scope switch; agent lists show the env switch.

  if ((await scope.count()) > 0) {
    await expect(scope).toHaveAttribute('data-env', env);
    await expect(scope).toHaveText(label);

    return;
  }

  await expect(page.locator('header.topbar .env-switch .select-value')).toHaveText(label);
}

/** Let queries and late effects finish so a crash after data settles cannot hide. */
async function settlePage(page: Page) {
  await page.waitForLoadState('networkidle');
  // networkidle is 500 ms of quiet; one more quiet window catches effects that
  // throw shortly after mount, such as a deferred render error.
  await page.waitForTimeout(500);
}

async function expectSubpage(page: Page, subpage: Subpage) {
  await settlePage(page);

  await expectUsableShell(page);
  await expectNoCrash(page);
  await expect.poll(() => new URL(page.url()).pathname).toBe(subpage.path);

  if (subpage.notFound) {
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  } else {
    await expect(page.getByRole('heading', { name: 'Page not found' })).toHaveCount(0);
  }

  await expectNavSection(page, subpage.section);
  await expectEnvironment(page, subpage);
}

function subpageTest(subpage: Subpage) {
  test(`${subpage.name} keeps the shell usable and the nav honest`, async ({ page }) => {
    const pageErrors = collectPageErrors(page);

    await stubDataSources(page);
    await preparePage(page, subpage);
    await page.goto(subpage.path);
    await expectSubpage(page, subpage);

    expect(pageErrors).toEqual([]);
  });
}

test.describe('subpage invariants', () => {
  for (const subpage of SUBPAGES) subpageTest(subpage);
});

test('random subpages keep the shell usable and the nav honest', async ({ page }) => {
  const seed = seedFromEnv();
  const source = mulberry32(seed);
  const pageErrors = collectPageErrors(page);

  await stubDataSources(page);

  for (let index = 0; index < 6; index++) {
    const subpage = randomSubpage(index, source);

    await test.step(`${subpage.name} (seed ${seed})`, async () => {
      await preparePage(page, subpage);
      await page.goto(subpage.path);
      await expectSubpage(page, subpage);
    });
  }

  expect(pageErrors).toEqual([]);
});

test('unknown scopes fall back to the all-networks list', async ({ page }) => {
  await stubDataSources(page);

  for (const guard of GUARDS) {
    await page.goto(guard.path);
    await expect.poll(() => new URL(page.url()).pathname).toBe(guard.lands);
    await expectUsableShell(page);
    await expectNoCrash(page);
  }
});

test('a random walk through internal links stays in the app', async ({ page }) => {
  test.setTimeout(60_000);
  const seed = seedFromEnv();
  const source = mulberry32(seed);
  const pageErrors = collectPageErrors(page);

  await stubDataSources(page);

  await test.step(`random walk (seed ${seed})`, async () => {
    const frontier = ['/agents/base'];
    const visited = new Set<string>();
    const limit = 20;

    while (frontier.length > 0 && visited.size < limit) {
      const next = frontier.splice(Math.floor(source() * frontier.length), 1)[0];

      if (next === undefined || visited.has(next)) continue;

      await test.step(`walk to ${next} (seed ${seed})`, async () => {
        await page.goto(next);
        await settlePage(page);
        await expectUsableShell(page);
        await expectNoCrash(page);
        await expect(page.getByRole('heading', { name: 'Page not found' })).toHaveCount(0);

        // A guard may redirect; the destination is the page that must hold the invariants.
        const landed = new URL(page.url()).pathname;
        const section = landed.split('/')[1] ?? '';

        visited.add(next);
        visited.add(landed);
        await expectNavSection(page, NAV_SECTIONS.has(section) ? section : null);

        const hrefs = await page
          .locator('a[href^="/"]')
          .evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute('href') ?? ''));

        for (const href of hrefs) {
          const path = new URL(href, 'http://127.0.0.1').pathname;

          if (!visited.has(path) && !frontier.includes(path)) frontier.push(path);
        }
      });
    }

    // The walk must actually traverse the app, not stop at the first page.
    expect(visited.size).toBeGreaterThan(5);
    expect(pageErrors).toEqual([]);
  });
});
