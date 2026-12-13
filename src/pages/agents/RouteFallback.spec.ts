import { expect, test } from '@playwright/test';

test('shows a not-found page for an unknown route', async ({ page }) => {
  await page.goto('/not-a-repuscan-page');

  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Browse agents' })).toBeVisible();
});
