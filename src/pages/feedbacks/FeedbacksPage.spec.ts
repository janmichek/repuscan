import { expect, test } from '@playwright/test';

test('shows a chain failure instead of an empty indexed feed', async ({ page }) => {
  await page.route('**/*', (route) => {
    const url = route.request().url();

    // Idle status keeps the owned index out of the path so the page must fall back live.
    if (url.includes('/api/networks')) {
      return route.fulfill({
        json: [
          {
            code: 'BASE',
            name: 'Base',
            shortName: 'Base',
            slug: 'base',
            symbol: 'B',
            color: 'blue',
            chainId: 8453,
            testnet: false,
            lastIndexedBlock: null,
            syncStatus: 'idle',
            syncedAt: null,
            headBlock: null,
            lagBlocks: null,
            indexed: false,
          },
        ],
      });
    }

    if (url.startsWith('http://127.0.0.1') || url.startsWith('http://localhost')) {
      return route.continue();
    }

    // Immediate 500s beat viem's per-request hang; `abort()` can sit until CHAIN_TIMEOUT_MS.
    return route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'rpc down' }),
    });
  });

  // One chain keeps the live fallback under the assertion; `/feedbacks/all` walks every
  // mainnet in waves of 8 and can outlast a short timeout after retries.
  await page.goto('/feedbacks/base');

  await expect(page.getByText(/Could not load feedback/)).toBeVisible({ timeout: 35_000 });
});

const now = Math.floor(Date.now() / 1000);

function feedbackRow(address: string, tokenId: string, agentName: string, value: number) {
  return {
    chainId: 8453,
    tokenId,
    client: address,
    index: 0,
    value,
    revoked: false,
    createdAt: now - 120,
    agentName,
  };
}

test('opens a feedback row on its detail page', async ({ page }) => {
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());

    if (url.pathname === '/api/networks') {
      return route.fulfill({
        json: [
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
            syncedAt: now - 3_600,
            headBlock: 10_100,
            lagBlocks: 100,
            indexed: true,
          },
        ],
      });
    }

    if (url.pathname === '/api/feedbacks') {
      return route.fulfill({
        json: {
          items: [feedbackRow('0x1111111111111111111111111111111111111111', '1', 'Alpha', 90)],
          hasMore: false,
          total: 1,
          agents: 1,
          reviewers: 1,
        },
      });
    }

    if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') return route.continue();

    return route.fulfill({ status: 404, json: { error: 'not mocked' } });
  });

  await page.goto('/feedbacks/base');
  await page.getByRole('link', { name: 'Open Alpha' }).click();

  await expect(page).toHaveURL(/\/feedbacks\/base\/1\/0\?client=0x111/);
});

test('pages the index one page at a time with full-history stats', async ({ page }) => {
  const requests: string[] = [];

  const staleNetworks = [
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
      syncedAt: now - 3_600,
      headBlock: 10_100,
      lagBlocks: 100,
      indexed: true,
    },
  ];

  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());

    if (url.pathname === '/api/networks') return route.fulfill({ json: staleNetworks });

    if (url.pathname === '/api/feedbacks') {
      requests.push(url.search);

      const indexPage = Number(url.searchParams.get('page') ?? '0');

      const rows =
        indexPage === 0
          ? [
              feedbackRow('0x1111111111111111111111111111111111111111', '1', 'Alpha', 90),
              feedbackRow('0x3333333333333333333333333333333333333333', '3', 'Gamma', 70),
            ]
          : [feedbackRow('0x2222222222222222222222222222222222222222', '2', 'Beta', 40)];

      return route.fulfill({
        json: { items: rows, hasMore: true, total: 60, agents: 12, reviewers: 9 },
      });
    }

    if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') return route.continue();

    return route.fulfill({ status: 404, json: { error: 'not mocked' } });
  });

  await page.goto('/feedbacks/base');

  await expect(page.getByRole('cell', { name: /Alpha/ })).toBeVisible();
  const stalePill = page.locator('.page-fact.tone-warn').filter({ hasText: 'Index stale' });

  await expect(page.locator('.page-fact').first()).toContainText('Index stale');
  await expect(stalePill).toContainText('1h ago');
  await stalePill.hover();
  await expect(page.getByRole('tooltip')).toContainText(/The index last synced 1h ago/);

  // The header counts come with the page, so they describe the whole index even
  // though only one page of rows is in the browser.
  await expect(page.getByText('60 feedback rows')).toBeVisible();
  await expect(page.getByText('12 agents rated')).toBeVisible();
  await expect(page.getByText('9 reviewers')).toBeVisible();
  await expect(page.getByText('1–25 of 60')).toBeVisible();

  // The pager docks to the bottom of the viewport while the table scrolls.
  await expect(page.locator('.pagination-dock')).toHaveCSS('position', 'sticky');

  // Nothing is loaded until the reader asks for the next page.
  expect(requests).toHaveLength(1);
  await expect(page.getByRole('cell', { name: /Beta/ })).toHaveCount(0);

  await page.getByRole('button', { name: '2', exact: true }).click();

  await expect(page.getByRole('cell', { name: /Beta/ })).toBeVisible();
  expect(requests.map((search) => new URLSearchParams(search).get('page'))).toEqual(['0', '1']);
});

test('keeps the pager usable when an index page fails', async ({ page }) => {
  let failOlderPage = true;
  let olderPageAttempts = 0;

  const staleNetworks = [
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
      syncedAt: now - 3_600,
      headBlock: 10_100,
      lagBlocks: 100,
      indexed: true,
    },
  ];

  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());

    if (url.pathname === '/api/networks') return route.fulfill({ json: staleNetworks });

    if (url.pathname === '/api/feedbacks') {
      const indexPage = Number(url.searchParams.get('page') ?? '0');

      if (indexPage === 0) {
        return route.fulfill({
          json: {
            items: [feedbackRow('0x1111111111111111111111111111111111111111', '1', 'Alpha', 90)],
            hasMore: true,
            total: 60,
            agents: 12,
            reviewers: 9,
          },
        });
      }

      olderPageAttempts++;

      if (failOlderPage) {
        return route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'index page failed' }),
        });
      }

      return route.fulfill({
        json: {
          items: [feedbackRow('0x2222222222222222222222222222222222222222', '2', 'Beta', 40)],
          hasMore: true,
          total: 60,
          agents: 12,
          reviewers: 9,
        },
      });
    }

    if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') return route.continue();

    return route.fulfill({ status: 404, json: { error: 'not mocked' } });
  });

  await page.goto('/feedbacks/base');

  await expect(page.getByRole('cell', { name: /Alpha/ })).toBeVisible();

  await page.getByRole('button', { name: '2', exact: true }).click();

  // The failed page stays an error with a retry instead of falling back to a
  // live window that would silently replace the page the reader asked for.
  await expect(page.getByText(/Could not load this page of feedback/)).toBeVisible({
    timeout: 20_000,
  });
  expect(olderPageAttempts).toBeGreaterThan(1);
  await expect(page.getByRole('cell', { name: /Beta/ })).toHaveCount(0);

  failOlderPage = false;
  await page.getByRole('button', { name: 'Retry' }).click();

  await expect(page.getByRole('cell', { name: /Beta/ })).toBeVisible();
  await expect(page.getByText(/Could not load this page of feedback/)).toHaveCount(0);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  const phoneNetwork = {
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
    syncedAt: now - 3_600,
    headBlock: 10_100,
    lagBlocks: 100,
    indexed: true,
  };

  test('reads a feedback row as one card, not a clipped table', async ({ page }) => {
    await page.route('**/*', (route) => {
      const url = new URL(route.request().url());

      if (url.pathname === '/api/networks') return route.fulfill({ json: [phoneNetwork] });

      if (url.pathname === '/api/feedbacks') {
        return route.fulfill({
          json: {
            items: [
              {
                ...feedbackRow('0x1111111111111111111111111111111111111111', '1', 'Alpha', 90),
                tag1: 'quality',
              },
            ],
            hasMore: false,
            total: 1,
            agents: 1,
            reviewers: 1,
          },
        });
      }

      if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') return route.continue();

      return route.fulfill({ status: 404, json: { error: 'not mocked' } });
    });

    await page.goto('/feedbacks/base');

    const table = page.locator('.feedbacks-table');
    const row = table.locator('tbody tr').first();

    // The header row gives way to the card, and the row's own facts stay on screen.
    await expect(table.locator('thead')).toBeHidden();
    await expect(row.getByText('Alpha')).toBeVisible();
    await expect(row.getByText('90')).toBeVisible();
    await expect(row.getByText('quality')).toBeVisible();
    await expect(row.getByText('2m ago')).toBeVisible();

    // Nothing is parked off screen behind a horizontal scroll.
    const hidden = await page
      .locator('.table-wrap')
      .evaluate((el) => el.scrollWidth - el.clientWidth);

    expect(hidden).toBeLessThanOrEqual(0);

    // The whole card is still one link to the row's detail page.
    await row.click();

    await expect(page).toHaveURL(/\/feedbacks\/base\/1\/0\?client=0x111/);
  });
});
