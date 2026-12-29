import { expect, test } from '@playwright/test';

const PAGE = '/docs';

const INK = {
  light: 'rgb(11, 29, 39)',
  dark: 'rgb(230, 244, 248)',
};

test.describe('theme switch', () => {
  test('auto follows the system color scheme', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto(PAGE);

    await expect(page.locator('html')).not.toHaveAttribute('data-theme');
    await expect(page.locator('body')).toHaveCSS('color', INK.light);

    await page.emulateMedia({ colorScheme: 'dark' });

    await expect(page.locator('body')).toHaveCSS('color', INK.dark);
  });

  test('pins light or dark over the system and survives a reload', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto(PAGE);

    const trigger = page.getByRole('button', { name: /Color theme/ });

    await trigger.click();
    await page.getByRole('option', { name: 'Dark', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('body')).toHaveCSS('color', INK.dark);

    // A pinned scheme ignores the OS preference.
    await page.emulateMedia({ colorScheme: 'light' });
    await expect(page.locator('body')).toHaveCSS('color', INK.dark);

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('body')).toHaveCSS('color', INK.dark);

    await trigger.click();
    await page.getByRole('option', { name: 'Light', exact: true }).click();
    await expect(page.locator('body')).toHaveCSS('color', INK.light);

    await trigger.click();
    await page.getByRole('option', { name: /Auto/ }).click();
    await expect(page.locator('html')).not.toHaveAttribute('data-theme');
    await expect(page.locator('body')).toHaveCSS('color', INK.light);
    expect(await page.evaluate(() => localStorage.getItem('repuscan:theme'))).toBeNull();
  });
});
