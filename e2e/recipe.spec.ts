import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test.beforeEach(async ({ page }) => {
  await page.goto('./#/bar');
  await page.getByRole('button', { name: 'Rose', exact: true }).click();
  await page.getByText('Medium', { exact: true }).click();
  await page.getByRole('button', { name: 'Tulip', exact: true }).click();
  await page.getByRole('link', { name: 'See what to buy' }).click();
  await expect(page.getByRole('heading', { name: 'Bouquet recipe' })).toBeVisible();
});

test('the recipe lists what to buy and how long to cut it', async ({ page, isMobile }) => {
  // A phone has already trimmed them to suit each other.
  const [rose, tulip] = isMobile ? [/^Rose × 1 \d+ cm$/, /^Tulip × 1 \d+ cm$/] : ['Rose × 1 55 cm', 'Tulip × 1 40 cm'];
  await expect(page.getByRole('row', { name: rose })).toBeVisible();
  await expect(page.getByRole('row', { name: tulip })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test('printing leaves out the menu and buttons', async ({ page }) => {
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('navigation')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Print' })).toBeHidden();
  await expect(page.getByRole('table')).toBeVisible();
});

test('the bouquet downloads as a PNG', async ({ page }) => {
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save as picture' }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe('petallab-bouquet.png');

  const file = await readFile(await download.path());
  expect(file.subarray(1, 4).toString()).toBe('PNG');
  expect([file.readUInt32BE(16), file.readUInt32BE(20)]).toEqual([1200, 1200]);
  // A blank picture of this size compresses to a few kilobytes, so this proves the flowers were drawn.
  expect(file.length).toBeGreaterThan(15_000);
});

test('the recipe names the paper and the tie that were chosen', async ({ page }) => {
  await page.getByRole('link', { name: 'Rearrange' }).click();
  await page.getByRole('button', { name: 'Wrap', exact: true }).click();
  await page.getByRole('button', { name: 'Blush paper' }).click();
  await page.getByText('Bows', { exact: true }).click();
  await page.getByRole('button', { name: 'Garden twine' }).click();
  await page.getByRole('link', { name: 'See what to buy' }).click();
  await expect(page.getByText('Tied by hand, no vase. Blush paper and garden twine.')).toBeVisible();
});
