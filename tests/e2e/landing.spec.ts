import { expect, test } from '@playwright/test';

test('search from the hero', async ({ page }) => {
  await page.goto('/en');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Book your next day on the Red Sea');
  await page.getByLabel('Date').fill('2027-03-10');
  await page.getByRole('button', { name: 'More guests' }).click();
  await page.getByRole('button', { name: 'More guests' }).click();
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page).toHaveURL('/en/search?city=hurghada&date=2027-03-10&group_size=4');
});
test('destination card preselects the city', async ({ page }) => {
  await page.goto('/en');
  await page.getByRole('link', { name: /El Gouna/ }).click();
  await expect(page.getByLabel('Destination')).toHaveValue('el-gouna');
});
test('landing shows no prices', async ({ page }) => {
  await page.goto('/en');
  await expect(page.getByText(/EGP\s?\d/)).toHaveCount(0);
});
