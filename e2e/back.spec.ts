import { expect, test, type Page } from '@playwright/test';

const add = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click();
const stemCount = (page: Page) => page.locator('.stem-count');

async function openFirstDesign(page: Page) {
  await page.goto('./#/designs');
  await page.locator('.counter a').first().click();
  await expect(page.locator('.stage')).toBeVisible();
}

test('changes to a design survive the shopping list and a reload', async ({ page }) => {
  await openFirstDesign(page);
  const before = await stemCount(page).textContent();
  await add(page, 'Rose');
  await expect(stemCount(page)).not.toHaveText(before!);
  const after = await stemCount(page).textContent();

  await page.getByRole('link', { name: 'See what to buy' }).click();
  await expect(page.getByRole('table')).toBeVisible();
  await page.goBack();
  await expect(stemCount(page)).toHaveText(after!);
  await page.reload();
  await expect(stemCount(page)).toHaveText(after!);
});

test('opening the same design again starts from the design', async ({ page }) => {
  await openFirstDesign(page);
  const before = await stemCount(page).textContent();
  await add(page, 'Rose');
  await openFirstDesign(page);
  await expect(stemCount(page)).toHaveText(before!);
});

test('a challenge keeps its bunches after the shopping list', async ({ page }) => {
  await page.goto('./#/store/corner-shop-trio');
  await page.getByRole('button', { name: /^Add Half dozen roses/ }).click();
  await page.getByRole('button', { name: 'Start arranging' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await page.getByRole('button', { name: /^Rose \d+ left$/ }).click();
  await page.getByRole('link', { name: 'See what to buy' }).click();
  await expect(page.getByRole('table')).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('button', { name: 'Rose 5 left' })).toBeVisible();
});

test('Back returns to the same filter and the same place on the counter', async ({ page }) => {
  await page.goto('./#/designs');
  await page.getByText('Romance', { exact: true }).click();
  const counter = page.locator('.counter');
  await counter.evaluate((row) => (row.scrollLeft = 500));
  const place = await counter.evaluate((row) => row.scrollLeft);
  expect(place).toBeGreaterThan(20);
  await page.waitForTimeout(100);
  await counter
    .locator('a')
    .nth(2)
    .evaluate((link: HTMLElement) => link.click());
  await expect(page.locator('.stage')).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('radio', { name: 'Romance' })).toBeChecked();
  expect(await counter.evaluate((row) => row.scrollLeft)).toBeCloseTo(place, -1);
});

test('Back returns to the same flower', async ({ page }) => {
  await page.goto('./#/flowers');
  await add(page, 'Dahlia');
  await page.getByRole('link', { name: 'Keep flowers fresh' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Buying and care' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 2, name: 'Dahlia' })).toBeVisible();
});

test('Back returns to the same height on the page, and a link opens at the top', async ({ page }) => {
  await page.goto('./');
  await page.evaluate(() => window.scrollTo({ top: 1400, behavior: 'instant' }));
  await page
    .locator('.home-idea')
    .first()
    .evaluate((link: HTMLElement) => link.click());
  await expect(page.locator('.stage')).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await page.goBack();
  await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(1400);
  await page.reload();
  await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(1400);
});

test('a new page takes the focus to its heading, and the first one leaves it alone', async ({ page }) => {
  await page.goto('./#/lessons');
  await expect(page.getByRole('heading', { level: 1, name: 'Lessons' })).not.toBeFocused();
  await page.locator('.meadow-ground a').first().press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'Cut to the right height' })).toBeFocused();
});

test('the next puzzle starts at its heading', async ({ page }) => {
  await page.goto('./#/spot');
  await page.getByRole('button', { name: 'The height' }).press('Enter');
  await page.getByRole('button', { name: 'Next bouquet' }).press('Enter');
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
});

test('a second finger does not pull the flower away from the first', async ({ page, hasTouch }) => {
  test.skip(!hasTouch, 'Needs a touch screen');
  // The only bench where a phone can drag.
  await page.goto('./#/ikebana/sogetsu-upright');
  await add(page, 'Winterberry');
  await page.waitForTimeout(400);
  const bloom = (await page.locator('.stem .stem-ring').boundingBox())!;
  const stage = (await page.locator('.stage').boundingBox())!;
  const first = { x: bloom.x + bloom.width / 2 + 40, y: bloom.y + bloom.height / 2, id: 1 };
  const second = { x: stage.x + 90, y: stage.y + 40, id: 2 };
  const devtools = await page.context().newCDPSession(page);
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', touchPoints: { x: number; y: number; id: number }[]) =>
    devtools.send('Input.dispatchTouchEvent', { type, touchPoints });

  await touch('touchStart', [{ ...first, x: first.x - 40 }]);
  await touch('touchMove', [{ ...first, x: first.x - 20 }]);
  await touch('touchMove', [first]);
  const stem = page.locator('.stem');
  await expect(stem).toHaveAccessibleName(/right/);
  await page.waitForTimeout(100);
  const held = await stem.getAttribute('aria-label');
  await touch('touchStart', [first, second]);
  for (const step of [20, 40, 60]) await touch('touchMove', [first, { ...second, x: second.x + step }]);
  await page.waitForTimeout(100);
  expect(await stem.getAttribute('aria-label')).toBe(held);
  await touch('touchEnd', []);
});
