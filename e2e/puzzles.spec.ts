import { expect, test } from '@playwright/test';

test('playing to the end shows how many were spotted', async ({ page }) => {
  await page.goto('./#/lessons');
  await page.getByRole('link', { name: 'Spot the problem' }).click();

  await page.getByRole('button', { name: 'The height' }).click();
  await expect(page.getByRole('status')).toContainText('Yes.');
  await page.getByRole('button', { name: 'Next bouquet' }).click();

  await page.getByRole('button', { name: 'The height' }).click();
  await expect(page.getByRole('status')).toContainText('Not quite. Look at the shape.');

  for (let left = 8; left > 0; left--) {
    await page.getByRole('button', { name: 'Next bouquet' }).click();
    await page.getByRole('button', { name: 'The colors' }).click();
  }
  await page.getByRole('button', { name: 'See how you did' }).click();
  await expect(page.getByRole('heading', { name: 'You spotted 3 of 10' })).toBeVisible();
});
