import { expect, test } from '@playwright/test';

test('root redirects to /en', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('unsupported locale is 404', async ({ page }) => {
  expect((await page.goto('/ar'))?.status()).toBe(404);
});
