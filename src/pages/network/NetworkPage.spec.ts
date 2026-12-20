import { expect, test } from '@playwright/test';

const now = Math.floor(Date.now() / 1000);
const today = Math.floor(now / 86_400) * 86_400;

const network = {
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
  syncedAt: now - 60,
  headBlock: 10_100,
  lagBlocks: 100,
  indexed: true,
};

const health = {
  chainId: 8453,
  rows: 900,
  agents: 100,
  reviewers: 60,
  average: 80,
  rawAverage: 4,
  perfectShare: 0.5,
  revoked: 3,
  from: today - 10 * 86_400,
  to: now - 120,
  ratingValues: [80, 90],
  topAgents: [{ tokenId: '42', agentName: 'Atlas', rows: 10, reviewers: 5, average: 80 }],
  suspects: [
    {
      client: '0x2222222222222222222222222222222222222222',
      rows: 10,
      agents: 10,
      average: 80,
      labels: ['bulk'],
      suspicion: 2,
    },
  ],
  lookalikes: [
    {
      agents: [{ tokenId: '42', agentName: 'Atlas' }],
      reviewers: ['0x2222222222222222222222222222222222222222'],
      similarity: 1,
    },
  ],
  volume: [{ day: today - 86_400, clean: 10, revoked: 1 }],
};

const feedback = {
  chainId: 8453,
  tokenId: '7',
  client: '0x2222222222222222222222222222222222222222',
  index: 0,
  value: 80,
  revoked: false,
  createdAt: now - 120,
  agentName: 'Atlas',
};

test('takes the health analysis from the index and shows the latest feedback', async ({ page }) => {
  const healthRequests: string[] = [];
  const feedbackRequests: string[] = [];

  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());

    if (url.pathname === '/api/networks') return route.fulfill({ json: [network] });

    if (url.pathname === '/api/networks/8453/health') {
      healthRequests.push(url.pathname);

      return route.fulfill({ json: health });
    }

    if (url.pathname === '/api/feedbacks') {
      feedbackRequests.push(url.search);

      return route.fulfill({
        json: { items: [feedback], hasMore: true, total: 60, agents: 12, reviewers: 9 },
      });
    }

    if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') return route.continue();

    return route.fulfill({ status: 404, json: { error: 'not mocked' } });
  });

  await page.goto('/network/base');

  await expect(page.locator('.page-header h1')).toHaveText('Base');
  await expect(page.locator('.page-header-sub')).toHaveText(
    'Every feedback row on this chain, from the index.'
  );
  await expect(page.locator('.page-header-icon')).toBeVisible();

  // One request replaces the whole-history walk; the tiles describe every row.
  await expect(page.locator('.tile.tone-main')).toContainText('900');
  await expect(page.getByText('900 feedback rows')).toHaveCount(0);
  expect(healthRequests).toHaveLength(1);

  const activity = page.locator('.activity');
  await expect(activity.getByRole('heading', { name: 'Activity' })).toBeVisible();
  await expect(activity.getByRole('img', { name: /Feedback per day in \d{4}/ })).toBeVisible();
  await expect(activity.locator('.activity-facts')).toContainText('Last 30 days11');

  await page.getByRole('tab', { name: /Suspect reviewers/ }).click();
  await expect(page.getByRole('link', { name: '0x2222…2222', exact: true })).toBeVisible();

  await page.getByRole('tab', { name: /Feedback/ }).click();
  await expect(page.getByRole('cell', { name: /Atlas/ })).toBeVisible();
  await expect(page.getByText(/Showing the latest 1 of 60 feedback rows/)).toBeVisible();

  expect(feedbackRequests.map((search) => new URLSearchParams(search).get('pageSize'))).toEqual([
    '100',
  ]);

  await page.getByRole('cell', { name: /Atlas/ }).click();
  await expect(page).toHaveURL(/\/agents\/base\/7\/feedback\/0\?client=0x2222/);
});

test('shows a retry when the health analysis fails', async ({ page }) => {
  let failing = true;

  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());

    if (url.pathname === '/api/networks') return route.fulfill({ json: [network] });

    if (url.pathname === '/api/networks/8453/health') {
      return failing
        ? route.fulfill({ status: 503, json: { error: 'unavailable' } })
        : route.fulfill({ json: health });
    }

    if (url.pathname === '/api/feedbacks') {
      return route.fulfill({
        json: { items: [], hasMore: false, total: 0, agents: 0, reviewers: 0 },
      });
    }

    if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') return route.continue();

    return route.fulfill({ status: 404, json: { error: 'not mocked' } });
  });

  await page.goto('/network/base');

  await expect(page.getByText(/Could not load the feed/)).toBeVisible({ timeout: 20_000 });

  failing = false;
  await page.getByRole('button', { name: 'Retry' }).click();

  await expect(page.locator('.tile.tone-main')).toContainText('900');
});
