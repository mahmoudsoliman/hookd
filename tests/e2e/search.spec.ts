import { expect, test } from '@playwright/test';

test('no params → gate, no prices', async ({ page }) => {
  await page.goto('/en/search');
  await expect(page.getByText('Pick a date and group size to see boats and prices')).toBeVisible();
  await expect(page.getByTestId('trip-card')).toHaveCount(0);
  await expect(page.getByText(/EGP\s?\d/)).toHaveCount(0);
});
test('invalid group keeps the valid city and date', async ({ page }) => {
  await page.goto('/en/search?city=el-gouna&date=2027-03-10&group_size=99');
  await expect(page.getByLabel('Destination')).toHaveValue('el-gouna');
  await expect(page.getByLabel('Date')).toHaveValue('2027-03-10');
  await expect(page.getByTestId('trip-card')).toHaveCount(0);
});
test('fully booked day → pick a nearest date', async ({ page }) => {
  await page.goto('/en/search?city=hurghada&date=2027-03-20&group_size=6');
  await page.getByRole('link', { name: 'Fri 19 Mar 2027' }).click();
  await expect(page.getByTestId('trip-card')).toHaveCount(4);
});
