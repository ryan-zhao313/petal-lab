import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const PAGES = ['#/', '#/lessons', '#/lessons/right-height', '#/lessons/low-and-lush', '#/store', '#/store/corner-shop-trio', '#/designs', '#/flowers', '#/basics', '#/spot', '#g=broken'];

for (const path of PAGES) {
  test(`${path} has no accessibility problems and fits the screen`, async ({ page }) => {
    await page.goto(`./${path}`);
    await expect(page.getByRole('heading', { level: 1 })).toBeAttached();

    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)).toEqual([]);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test('a finished bouquet with the gift form open has no accessibility problems', async ({ page }) => {
  await page.goto('./');
  await page.getByLabel('Vase').selectOption('hand-tied');
  for (const name of ['Rose', 'Carnation', 'Italian ruscus']) {
    await page.getByRole('button', { name, exact: true }).click();
  }
  await page.getByRole('button', { name: 'Send as a gift' }).click();
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)).toEqual([]);
});

test('the built site works from a subfolder', async ({ page }) => {
  const types: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
  const missing: string[] = [];
  await page.route('http://florist.test/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    const file = path.replace('/games/petal-lab/', '') || 'index.html';
    if (path === `/games/petal-lab/${file}` || path === '/games/petal-lab/') {
      return route.fulfill({ body: await readFile(join('dist', file)), contentType: types[extname(file)] ?? 'application/octet-stream' });
    }
    missing.push(path);
    return route.abort();
  });

  await page.goto('http://florist.test/games/petal-lab/#/lessons');
  await expect(page.getByRole('heading', { level: 1, name: 'Lessons' })).toBeVisible();
  await expect(page).toHaveTitle('Lessons | PetalLab');
  expect(missing).toEqual([]);
});

test('the flowers page helps with choosing and rescuing flowers', async ({ page }) => {
  await page.goto('./#/flowers');
  await expect(page.getByRole('region', { name: 'Pick a fresh bunch' }).getByRole('listitem')).not.toHaveCount(0);
  await expect(page.getByRole('region', { name: 'When something goes wrong' }).getByText('A rose hangs its head')).toBeVisible();
});

test('designs can be filtered by moment', async ({ page }) => {
  await page.goto('./#/designs');
  await page.getByRole('combobox', { name: /^For/ }).selectOption('Sympathy');
  await expect(page.getByRole('heading', { name: 'White linen' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Opposites attract' })).toHaveCount(0);
});

test('the color wheel turns by keyboard', async ({ page }) => {
  await page.goto('./#/basics');
  const fits = page.locator('.wheel-fits');
  await page.getByRole('combobox', { name: /^Plan/ }).selectOption('One color');
  const before = await fits.textContent();
  await page.getByRole('slider', { name: 'Turn' }).press('End');
  await expect(fits).not.toHaveText(before!);
});
