import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

/** Text that is still fading in has too little contrast for a moment. */
const settle = (page: Page) =>
  page.waitForFunction(() => document.getAnimations().every(({ playState, timeline }) => playState !== 'running' || timeline !== document.timeline));

const PAGES = [
  '#/',
  '#/bar',
  '#/lessons',
  '#/lessons/right-height',
  '#/lessons/low-and-lush',
  '#/store',
  '#/store/corner-shop-trio',
  '#/designs',
  '#/flowers',
  '#/basics',
  '#/basics/tools',
  '#/basics/ideas',
  '#/basics/fresh',
  '#/basics/vases',
  '#/basics/ikebana',
  '#/basics/styles',
  '#/basics/open',
  '#/store/surprise-abc12',
  '#/lessons/take-some-away',
  '#/ikebana',
  '#/spot',
  '#g=broken',
];

for (const path of PAGES) {
  test(`${path} has no accessibility problems and fits the screen`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
    page.on('pageerror', ({ message }) => errors.push(message));
    await page.goto(`./${path}`);
    await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
    await settle(page);

    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)).toEqual([]);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test('the menu fits at every width', async ({ page }) => {
  await page.goto('./#/bar');
  await page.getByRole('button', { name: 'Rose', exact: true }).click();
  for (const width of [320, 390, 840, 1000, 1160]) {
    await page.setViewportSize({ width, height: 760 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `at ${width}px`).toBeLessThanOrEqual(0);
  }
});

test('the menu stands in the same place on every page', async ({ page }) => {
  const menu = page.getByRole('navigation', { name: 'Main' });
  await page.goto('./#/');
  const home = await menu.boundingBox();
  for (const path of ['bar', 'lessons', 'flowers', 'basics/ikebana', 'store/corner-shop-trio']) {
    await page.goto(`./#/${path}`);
    expect(await menu.boundingBox(), path).toEqual(home);
  }
});

test('a finished bouquet has no accessibility problems', async ({ page }) => {
  await page.goto('./#/bar');
  for (const name of ['Vases', 'No vase', 'Flowers', 'Rose', 'Medium', 'Carnation', 'Leaves', 'Italian ruscus']) {
    await page.locator('.shelf').getByText(name, { exact: true }).click();
  }
  await settle(page);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)).toEqual([]);
});

test('the built site works from a subfolder', async ({ page }) => {
  const types: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' };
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

test('the fresh page helps with choosing and rescuing flowers', async ({ page }) => {
  await page.goto('./#/basics/fresh');
  await expect(page.getByRole('region', { name: 'Pick a fresh bunch' }).getByRole('listitem')).not.toHaveCount(0);
  await expect(page.getByRole('region', { name: 'When something goes wrong' }).getByText('A rose hangs its head')).toBeVisible();
});

test('designs can be filtered by moment', async ({ page }) => {
  await page.goto('./#/designs');
  await page.getByText('Sympathy', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'White linen' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Opposites attract' })).toHaveCount(0);
});

test('walking along the counter reaches the last design', async ({ page }) => {
  await page.goto('./#/designs');
  const counter = page.locator('.counter');
  await expect(async () => {
    await counter.evaluate((row) => row.scrollTo(row.scrollWidth, 0));
    await expect(counter.getByRole('listitem')).toHaveCount(38, { timeout: 100 });
  }).toPass();
});

test('the color wheel turns by keyboard, by dragging and glides on after a flick', async ({ page }) => {
  await page.goto('./#/basics/ideas');
  const wheel = page.getByRole('slider', { name: 'Turn the color wheel' });
  const hue = async () => Number(await wheel.getAttribute('aria-valuenow'));
  await wheel.press('ArrowRight');
  await expect.poll(hue).toBe(45);

  await wheel.blur();
  await wheel.scrollIntoViewIfNeeded();
  const box = (await wheel.boundingBox())!;
  const at = (degrees: number) => {
    const angle = ((degrees - 90) * Math.PI) / 180;
    return [box.x + box.width * (0.5 + 0.34 * Math.cos(angle)), box.y + box.height * (0.5 + 0.34 * Math.sin(angle))] as const;
  };
  await page.mouse.move(...at(60));
  await page.mouse.down();
  for (let degrees = 60; degrees <= 90; degrees += 5) await page.mouse.move(...at(degrees));
  await expect.poll(async () => Math.abs((await hue()) - 15)).toBeLessThanOrEqual(4);
  for (let degrees = 90; degrees <= 120; degrees += 5) await page.mouse.move(...at(degrees));
  await page.mouse.up();
  await page.waitForTimeout(150);
  const released = await hue();
  await expect.poll(hue).not.toBe(released);
  await expect(wheel).not.toBeFocused();
});

test('the flower shelf shows its pictures, not only names', async ({ page }) => {
  await page.goto('./#/bar');
  const picture = page.locator('.shelf .places .portrait').first();
  expect((await picture.boundingBox())!.height).toBeGreaterThan(30);
});

test('a surprise set survives a reload, and the twist has to be met', async ({ page }) => {
  await page.goto('./#/store/surprise-abc12');
  const set = await page.locator('.surprise').innerText();
  await page.reload();
  expect(await page.locator('.surprise').innerText()).toBe(set);

  await page.getByRole('button', { name: 'Start arranging' }).click();
  await page.locator('.tray-stem').first().click();
  await expect(page.locator('.twist')).toContainText('11 more to go.');
  await expect(page.getByRole('button', { name: 'Finish challenge' })).toBeDisabled();
});

test('the opening hint shows on hover and goes away', async ({ page, isMobile }) => {
  test.skip(isMobile, 'A phone has no hover.');
  await page.goto('./#/flowers');
  const hint = page.getByText(/Stand a soft bud in warm water/);
  await page.getByRole('button', { name: 'How do I open it?' }).hover();
  await expect(hint).toBeVisible();
  await page.mouse.move(0, 0);
  await expect(hint).toBeHidden();
});

test('starting a surprise set brings the bench to the top', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 500 });
  await page.goto('./#/store/surprise-abc12');
  await page.getByRole('button', { name: 'Start arranging' }).click();
  await expect(page.locator('.stage')).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('choosing a filter goes back to the first design, even while the counter is moving', async ({ page, isMobile }) => {
  test.skip(isMobile, 'phones swipe, so they have no Walk on button');
  await page.goto('./#/designs');
  await page.getByRole('button', { name: 'Walk on' }).click();
  await page.getByText('Birthday', { exact: true }).click();
  await page.waitForTimeout(800);
  expect(await page.locator('.counter').evaluate((row) => row.scrollLeft)).toBe(0);
});

test('the home flower stands clear of the menu', async ({ page }) => {
  await page.goto('./#/');
  await settle(page);
  const [menu, bloom] = await Promise.all([
    page.getByRole('navigation', { name: 'Main' }).boundingBox(),
    page.locator('.home-bloom path').first().boundingBox(),
  ]);
  expect(bloom!.y).toBeGreaterThanOrEqual(menu!.y + menu!.height);
});

test('a full basket has no accessibility problems', async ({ page }) => {
  await page.goto('./#/store/corner-shop-trio');
  for (const name of ['Half dozen roses', 'Carnation bunch', 'Ten tulips']) await page.getByRole('button', { name: `Add ${name}` }).click();
  await expect(page.getByText('Your basket is full.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add Ten tulips 10 stems 1 picked' })).toBeVisible();
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished)));
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
