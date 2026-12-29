import { expect, test } from '@playwright/test';

const ethereum = {
  code: 'ETH',
  name: 'Ethereum',
  shortName: 'Ethereum',
  slug: 'ethereum',
  symbol: 'ETH',
  color: 'blue',
  chainId: 1,
  testnet: false,
  lastIndexedBlock: 20_000_000,
  syncStatus: 'ok',
  syncedAt: 2_000_000_000,
  headBlock: 20_000_100,
  lagBlocks: 100,
  indexed: true,
};

const owner = (address: string) => ({
  owner: address,
  agents: 2,
  chainIds: [1],
  latest: { chainId: 1, tokenId: '42', name: 'Atlas Broker' },
});

test('pages the full owner directory through the URL', async ({ page }) => {
  const requested: URL[] = [];

  await page.route(/\/api\/networks$/, (route) => route.fulfill({ json: [ethereum] }));
  await page.route(/\/api\/owners\/directory(\?|$)/, (route) => {
    const url = new URL(route.request().url());
    requested.push(url);
    const index = Number(url.searchParams.get('page') ?? 0);

    return route.fulfill({
      json: {
        items: [owner(`0x${String(index + 1).repeat(40)}`)],
        total: 60,
        scanned: 900,
        hasMore: index < 2,
      },
    });
  });

  await page.goto('/owners/ethereum');

  await expect(page.locator('.page-header-sub')).toHaveText(
    'Owners of indexed agents, one row per address.'
  );
  await expect(page.locator('.page-fact').filter({ hasText: 'owners' })).toContainText('60');
  await expect(page.locator('.page-fact').filter({ hasText: 'agents' })).toContainText('900');
  await expect(page.locator('table tbody tr')).toHaveCount(1);
  await expect(page.getByText('Atlas Broker')).toBeVisible();
  await expect(page.getByText('1–25 of 60')).toBeVisible();

  await page.getByRole('button', { name: 'Next page' }).click();

  await expect(page).toHaveURL(/page=2/);
  await expect(page.getByText('26–50 of 60')).toBeVisible();
  await expect(page.getByText('0x2222…2222')).toBeVisible();
  await expect.poll(() => requested.some((url) => url.searchParams.get('page') === '1')).toBe(true);
});

test('shows the API error instead of an empty indexed directory', async ({ page }) => {
  await page.route(/\/api\/networks$/, (route) => route.fulfill({ json: [ethereum] }));
  await page.route(/\/api\/owners\/directory(\?|$)/, (route) =>
    route.fulfill({ status: 503, json: { error: 'Owners are unavailable' } })
  );

  await page.goto('/owners/ethereum');

  await expect(page.getByText(/Could not load owners/)).toBeVisible();
});
