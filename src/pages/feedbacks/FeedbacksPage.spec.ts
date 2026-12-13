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

test('keeps using a stale index and pages older feedback', async ({ page }) => {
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

      return route.fulfill({ json: { items: rows, hasMore: indexPage === 0 } });
    }

    if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') return route.continue();

    return route.fulfill({ status: 404, json: { error: 'not mocked' } });
  });

  await page.goto('/feedbacks/base');

  await expect(page.getByRole('cell', { name: /Alpha/ })).toBeVisible();
  await expect(page.getByText(/The index last synced 1h ago/)).toBeVisible();
  await expect(page.getByText('2 feedback rows')).toBeVisible();

  await page.getByRole('button', { name: 'Load older feedback' }).click();

  await expect(page.getByRole('cell', { name: /Beta/ })).toBeVisible();
  await expect(page.getByText('That is everything the source holds.')).toBeVisible();
  expect(requests.map((search) => new URLSearchParams(search).get('page'))).toEqual(['0', '1']);
});

test('keeps paging open when an index page fails', async ({ page }) => {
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
          hasMore: false,
        },
      });
    }

    if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') return route.continue();

    return route.fulfill({ status: 404, json: { error: 'not mocked' } });
  });

  await page.goto('/feedbacks/base');

  await expect(page.getByRole('cell', { name: /Alpha/ })).toBeVisible();
  await page.getByRole('button', { name: 'Load older feedback' }).click();

  // The failed page retries in the background; once it settles the control is
  // back and the page must not claim the index is exhausted.
  await expect(page.getByRole('button', { name: 'Loading…' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Load older feedback' })).toBeVisible({
    timeout: 20_000,
  });
  await expect(page.getByText('That is everything the source holds.')).toHaveCount(0);
  expect(olderPageAttempts).toBeGreaterThan(1);

  failOlderPage = false;
  await page.getByRole('button', { name: 'Load older feedback' }).click();

  await expect(page.getByRole('cell', { name: /Beta/ })).toBeVisible();
  await expect(page.getByText('That is everything the source holds.')).toBeVisible();
});
