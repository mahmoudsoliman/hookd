import { expect, test } from '@playwright/test';

// Runs in both the desktop and mobile projects.
test('search → trip → checkout → waiting for owner, survives reload', async ({ page }) => {
  await page.goto('/en');
  await page.getByLabel('Date').fill('2027-03-10');
  await page.getByRole('button', { name: 'Search' }).click();
  await page.getByTestId('trip-card').filter({ hasText: 'Sea Breeze' }).first().click();
  await page.getByRole('link', { name: 'Request to book' }).click();
  await page.getByLabel('Full name').fill('Mona Adel');
  await page.getByLabel('Mobile number').fill('+20 10 1234 5678');
  await page.getByLabel('Email').fill('mona@example.com');
  await page.getByLabel('I accept the cancellation policy').check();
  await page.getByRole('button', { name: 'Send booking request' }).click();
  await expect(page).toHaveURL(/\/en\/bookings\/HK-[A-Z0-9]{5}\?token=/);
  const waiting = page.getByRole('heading', { name: 'Waiting for owner — you’ll hear back within 12 hours' });
  await expect(waiting).toBeVisible();
  await page.reload();
  await expect(waiting).toBeVisible();
});

test('checkout with a departure under 24h redirects to the trip page', async ({ page }) => {
  await page.goto('/en/trips/sea-breeze-fishing/checkout?date=2027-03-02&group_size=6&departure=06:00');
  await expect(page).toHaveURL('/en/trips/sea-breeze-fishing?date=2027-03-02&group_size=6');
});

const pages = ['/en', '/en/search?city=hurghada&date=2027-03-10&group_size=6',
  '/en/search?city=hurghada&date=2027-03-20&group_size=6',
  '/en/trips/sea-breeze-fishing?date=2027-03-10&group_size=6',
  '/en/trips/sea-breeze-fishing/checkout?date=2027-03-10&group_size=6&departure=06:00',
  '/en/bookings/HK-DEMO1?token=demo-token', '/en/bookings/HK-DEMO2?token=demo-token'];
for (const path of pages) {
  test(`no horizontal scroll on ${path}`, async ({ page }) => {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}
