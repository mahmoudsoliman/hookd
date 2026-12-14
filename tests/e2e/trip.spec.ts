import { expect, test } from '@playwright/test';

test('deep link without date and group asks for both, shows no price', async ({ page }) => {
  await page.goto('/en/trips/sea-breeze-fishing');
  await expect(page.getByText('Pick a date and group size to see this boat')).toBeVisible();
  await expect(page.getByText(/EGP\s?\d/)).toHaveCount(0);
  await expect(page.getByText('Sea Breeze')).toHaveCount(0);
  await page.getByLabel('Date').fill('2027-03-10');
  await page.getByRole('button', { name: 'Show boat' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Sea Breeze' })).toBeVisible();
});
test('unknown trip is 404', async ({ page }) => {
  expect((await page.goto('/en/trips/nope?date=2027-03-10&group_size=2'))?.status()).toBe(404);
});
test('card → charter page keeps the query', async ({ page }) => {
  await page.goto('/en/search?city=hurghada&date=2027-03-10&group_size=6');
  await page.getByTestId('trip-card').first().click();
  await expect(page).toHaveURL('/en/trips/sea-breeze-fishing?date=2027-03-10&group_size=6');
});
