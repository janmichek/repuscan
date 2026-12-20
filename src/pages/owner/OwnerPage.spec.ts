import { expect, test } from '@playwright/test';

const ADDRESS = '0x1111111111111111111111111111111111111111';

function agent(chainId: number, tokenId: string, name: string, testnet: boolean) {
  return {
    chainId,
    tokenId,
    name,
    owner: ADDRESS,
    protocols: ['MCP'],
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
    createdAt: 1_700_000_000,
    testnet,
  };
}

const items = [
  agent(8453, '7', 'Base Agent', false),
  agent(11_155_111, '42', 'Sepolia Agent', true),
];

test('lists an owner’s agents grouped per chain across the whole catalog', async ({ page }) => {
  const requested: URL[] = [];

  await page.route(/\/api\/agents(\?|$)/, (route) => {
    const url = new URL(route.request().url());
    requested.push(url);

    return route.fulfill({ json: { items, total: items.length, hasMore: false } });
  });

  await page.goto(`/owners/all/${ADDRESS}`);

  await expect(page.locator('.panel')).toHaveCount(2);
  await expect(page.locator('.panel h3').nth(0)).toContainText('Base');
  await expect(page.locator('.panel h3').nth(1)).toContainText('Ethereum Sepolia');
  await expect(page.getByText('Base Agent')).toBeVisible();
  await expect(page.getByText('Sepolia Agent')).toBeVisible();

  const first = requested[0];

  expect(first?.searchParams.get('owner')).toBe(ADDRESS);
  expect(first?.searchParams.get('chain')).toBeNull();
  expect(first?.searchParams.get('env')).toBeNull();
});
