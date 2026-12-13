import { expect, test } from '@playwright/test';

const networks = [
  {
    code: 'BASE',
    name: 'Base',
    shortName: 'Base',
    slug: 'base',
    symbol: 'B',
    color: 'blue',
    chainId: 8453,
    testnet: false,
    lastIndexedBlock: 10_000,
    syncStatus: 'ok',
    syncedAt: 2_000_000_000,
    headBlock: 10_100,
    lagBlocks: 100,
    indexed: true,
  },
];

const sepoliaNetwork = {
  code: 'SEP',
  name: 'Ethereum Sepolia',
  shortName: 'Eth Sepolia',
  slug: 'sepolia',
  symbol: 'S',
  color: 'gray',
  chainId: 11_155_111,
  testnet: true,
  lastIndexedBlock: 10_000,
  syncStatus: 'ok',
  syncedAt: 2_000_000_000,
  headBlock: 10_100,
  lagBlocks: 100,
  indexed: true,
};

const listPage = {
  items: [
    {
      chainId: 8453,
      tokenId: '1',
      name: 'Atlas Broker',
      owner: '0x1111111111111111111111111111111111111111',
      protocols: ['MCP'],
      x402: false,
      score: 91.2,
      ciLow: 82.4,
      ciHigh: 95.1,
      confidence: 'high',
      unrated: false,
      rawAverage: 93,
      ratedRows: 12,
      uniqueWallets: 6,
      feedbackCount: 18,
      formulaVersion: 'rep-1.0',
      createdAt: 1_736_154_840,
      testnet: false,
    },
    {
      chainId: 8453,
      tokenId: '2',
      name: 'Nova Scout',
      owner: '0x2222222222222222222222222222222222222222',
      protocols: ['A2A'],
      x402: true,
      score: null,
      ciLow: null,
      ciHigh: null,
      confidence: 'low',
      unrated: true,
      rawAverage: null,
      ratedRows: 0,
      uniqueWallets: 0,
      feedbackCount: 0,
      formulaVersion: 'rep-1.0',
      createdAt: 1_736_241_240,
      testnet: false,
    },
  ],
  total: 2,
  hasMore: false,
};

const detail = {
  chainId: 8453,
  tokenId: '1',
  name: 'Atlas Broker',
  description: null,
  imageUrl: null,
  owner: '0x1111111111111111111111111111111111111111',
  agentWallet: null,
  agentUri: null,
  active: null,
  x402: false,
  protocols: [],
  supportedTrust: [],
  services: [],
  version: null,
  registeredAt: 1_736_154_840,
  feedbackCount: 0,
  testnet: false,
  tagScales: {},
  feedback: [],
};

const scanDetail = {
  chain_id: 8453,
  token_id: '1',
  owner_address: '0x1111111111111111111111111111111111111111',
  agent_wallet: null,
  name: 'Scan Agent',
  description: null,
  image_url: null,
  supported_protocols: [],
  services: {},
  supported_trust_models: [],
  x402_supported: false,
  total_score: 42,
  average_score: 40,
  total_feedbacks: 2,
  is_active: true,
  created_at: '2026-01-01T00:00:00Z',
};

test('ranks by score and sorts the table through the URL', async ({ page }) => {
  const requested: URL[] = [];

  await page.route(/\/api\/networks$/, (route) => route.fulfill({ json: networks }));
  await page.route(/\/api\/agents(\?|$)/, (route) => {
    requested.push(new URL(route.request().url()));

    return route.fulfill({ json: listPage });
  });
  await page.goto('/agents/all');

  await expect(page.locator('.agents-table tbody tr.row-link')).toHaveCount(2);
  await expect(page.locator('.agents-table .score-unrated').first()).toHaveText('—');
  await expect(page.locator('.agents-table')).toContainText('91.2');
  await expect(page.getByRole('button', { name: 'Most rated' })).toHaveCount(0);
  await expect(page.locator('th[aria-sort="descending"]')).toContainText('Score');
  await expect
    .poll(() =>
      requested.some(
        (url) =>
          url.searchParams.get('sort') === 'score' && url.searchParams.get('order') === 'desc'
      )
    )
    .toBe(true);

  await page.getByRole('button', { name: /Score/ }).click();
  await expect(page).toHaveURL(/sort=score/);
  await expect(page).toHaveURL(/order=asc/);
  await expect(page.locator('th[aria-sort="ascending"]')).toContainText('Score');
  await expect
    .poll(() =>
      requested.some(
        (url) => url.searchParams.get('sort') === 'score' && url.searchParams.get('order') === 'asc'
      )
    )
    .toBe(true);

  await page.getByRole('button', { name: /Feedback/ }).click();
  await expect(page).toHaveURL(/sort=feedback/);
  await expect(page.locator('th[aria-sort="descending"]')).toContainText('Feedback');
  await expect
    .poll(() =>
      requested.some(
        (url) =>
          url.searchParams.get('sort') === 'feedback' && url.searchParams.get('order') === 'desc'
      )
    )
    .toBe(true);
});

test('sorts a stale indexed chain through the API instead of the live fallback', async ({
  page,
}) => {
  const stale = network({ syncedAt: 1_700_000_000 });
  const requested: URL[] = [];

  await page.route(/\/api\/networks$/, (route) => route.fulfill({ json: [stale] }));
  await page.route(/\/api\/agents(\?|$)/, (route) => {
    requested.push(new URL(route.request().url()));

    return route.fulfill({ json: listPage });
  });

  await page.goto('/agents/base');

  await expect(page.locator('.agents-table tbody tr.row-link')).toHaveCount(2);
  await expect(page.getByText('Live read · indexing')).toHaveCount(0);

  await page.getByRole('button', { name: /Feedback/ }).click();

  await expect(page).toHaveURL(/sort=feedback/);
  await expect
    .poll(() =>
      requested.some(
        (url) =>
          url.searchParams.get('sort') === 'feedback' && url.searchParams.get('order') === 'desc'
      )
    )
    .toBe(true);
});

function network<T extends object>(overrides: T) {
  const base = networks[0];

  if (!base) throw new Error('missing network fixture');

  return { ...base, ...overrides };
}

test('shows the agent API failure instead of an empty directory', async ({ page }) => {
  await page.route(/\/api\/networks$/, (route) => route.fulfill({ json: networks }));
  await page.route(/\/api\/agents(\?|$)/, (route) =>
    route.fulfill({ status: 503, json: { error: 'Agents are unavailable' } })
  );

  await page.goto('/agents/all');

  await expect(page.getByText(/Could not load agents/)).toBeVisible({ timeout: 20_000 });
});

test('says no networks are indexed when the directory has no indexed chains', async ({ page }) => {
  const idle = network({
    indexed: false,
    syncStatus: 'idle',
    lastIndexedBlock: null,
    syncedAt: null,
    headBlock: null,
    lagBlocks: null,
  });

  await page.route(/\/api\/networks$/, (route) => route.fulfill({ json: [idle] }));
  await page.route(/\/api\/agents(\?|$)/, (route) =>
    route.fulfill({ json: { items: [], total: 0, hasMore: false } })
  );

  await page.goto('/agents/all');

  await expect(page.locator('.agents-count').first()).toHaveText('not indexed yet');
  await expect(page.locator('.empty-state')).toContainText('No networks are indexed yet');
  await expect(page.locator('.empty-state')).toContainText(
    'Select a single network to read live from the chain.'
  );
});

test('counts indexed chains even when their cursor is older than the fresh window', async ({
  page,
}) => {
  const stale = network({
    indexed: true,
    syncedAt: 1_700_000_000,
  });

  const idle = network({
    code: 'ETH',
    name: 'Ethereum',
    shortName: 'Ethereum',
    slug: 'ethereum',
    chainId: 1,
    indexed: false,
    syncStatus: 'idle',
    lastIndexedBlock: null,
    syncedAt: null,
    headBlock: null,
    lagBlocks: null,
  });

  await page.route(/\/api\/networks$/, (route) => route.fulfill({ json: [stale, idle] }));
  await page.route(/\/api\/agents(\?|$)/, (route) => route.fulfill({ json: listPage }));

  await page.goto('/agents/all');

  await expect(page.locator('.agents-meta')).toContainText('1 of 2 indexed');
  await expect(page.locator('.agents-count').first()).toHaveText('2 registered');
});

test('shows an empty directory when a chain has no registered agents', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('repuscan:env', 'testnet'));
  await page.route(/publicnode\.com|thegraph\.com|tenderly\.co/, (route) => route.abort());
  await page.route(/\/api\/networks$/, (route) =>
    route.fulfill({ json: [...networks, sepoliaNetwork] })
  );
  await page.route(/\/api\/agents(\?|$)/, (route) =>
    route.fulfill({ json: { items: [], total: 0, hasMore: false } })
  );

  await page.goto('/agents/sepolia');

  await expect(page.locator('.agents-meta')).toContainText('Testnet · Ethereum Sepolia');
  await expect(page.locator('.agents-count')).toHaveText('0 registered');
  await expect(page.locator('.empty-state')).toContainText('No agents registered yet');
});

test('opens and closes agent details through the URL', async ({ page }) => {
  await page.route(/\/api\/networks$/, (route) => route.fulfill({ json: networks }));
  await page.route(/\/api\/agents\/\d+\/\d+$/, (route) => route.fulfill({ json: detail }));
  await page.route(/\/api\/agents(\?|$)/, (route) => route.fulfill({ json: listPage }));
  await page.route('https://8004scan.io/**', (route) => route.fulfill({ status: 404 }));

  await page.goto('/');
  await expect(page).toHaveURL(/\/agents\/all/);

  await page.goto('/agents/all?chain=8453');
  const agentRow = page.locator('.agents-table tbody tr.row-link').first();
  await expect(agentRow).toBeVisible({ timeout: 20_000 });
  await agentRow.click();

  await expect(page).toHaveURL(/\/agents\/base\/\d+$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Identity' })).toBeVisible();
  await page.getByRole('tab', { name: 'Identity' }).click();
  await expect(page.getByRole('heading', { name: 'Identity' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Registration' })).toBeVisible();
  await expect(page.getByRole('link', { name: /0x1111/ })).toHaveAttribute(
    'href',
    '/owners/base/0x1111111111111111111111111111111111111111'
  );

  await page.getByRole('link', { name: 'Agents', exact: true }).click();
  await expect(page).toHaveURL(/\/agents\/base$/);
  await expect(page.locator('.agents-table tbody tr.row-link').first()).toBeVisible({
    timeout: 20_000,
  });
});

test('shows the registration image and name the index has not stored', async ({ page }) => {
  const registration = {
    name: 'Hekron Bivar',
    image: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
  };

  const agentUri = `data:application/json,${encodeURIComponent(JSON.stringify(registration))}`;

  const indexed = {
    chainId: 8453,
    tokenId: '9',
    owner: '0x1111111111111111111111111111111111111111',
    protocols: [],
    x402: false,
    score: null,
    ciLow: null,
    ciHigh: null,
    confidence: 'low',
    unrated: true,
    rawAverage: null,
    ratedRows: 0,
    uniqueWallets: 0,
    feedbackCount: 0,
    formulaVersion: 'rep-1.0',
    testnet: false,
    agentUri,
  };

  await page.route(/\/api\/networks$/, (route) => route.fulfill({ json: networks }));
  await page.route(/\/api\/agents(\?|$)/, (route) =>
    route.fulfill({ json: { items: [indexed], total: 1, hasMore: false } })
  );

  await page.goto('/agents/base');

  const row = page.locator('.agents-table tbody tr.row-link').first();
  await expect(row.locator('.agent-title')).toHaveText('Hekron Bivar');
  await expect(row.locator('.avatar img')).toHaveAttribute('src', /^data:image\/gif;base64,/);
});

test('links the owner to its detail on the scan fallback', async ({ page }) => {
  await page.route(/\/api\/networks$/, (route) => route.fulfill({ json: networks }));
  await page.route('https://8004scan.io/api/v1/public/agents/8453/1', (route) =>
    route.fulfill({ json: { success: true, data: scanDetail } })
  );

  await page.goto('/scan/8453/1');

  await expect(page.getByRole('heading', { name: 'Identity' })).toBeVisible();
  await expect(page.getByRole('link', { name: /0x1111/ })).toHaveAttribute(
    'href',
    '/owners/base/0x1111111111111111111111111111111111111111'
  );
});
