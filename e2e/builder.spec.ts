import { expect, test, type Page } from '@playwright/test';

async function forEachShelf(page: Page, check: () => Promise<void>) {
  for (const section of ['Flowers', 'Leaves', 'Vases', 'Wrap']) {
    await page.getByRole('button', { name: section, exact: true }).click();
    for (const shelf of await page.locator('.shelf .chips label').all()) {
      await shelf.click();
      await check();
    }
  }
}

test.beforeEach(async ({ page }) => {
  await page.goto('./#/bar');
});

test('build a bouquet by pointer and see the score change', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones have no dragging');
  await page.getByRole('button', { name: 'Rose', exact: true }).click();
  const stem = page.getByRole('button', { name: /^Rose, upright/ });
  const scoreBefore = await page.locator('.score-total strong').textContent();

  // The view glides to fit a new flower.
  await page.waitForTimeout(400);
  const box = (await stem.boundingBox())!;
  const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 40, start.y + 90, { steps: 5 });
  await page.mouse.up();

  await expect(page.getByRole('button', { name: /^Rose, leaning \d+ degrees right/ })).toBeVisible();
  await expect(page.locator('.score-total strong')).not.toHaveText(scoreBefore!);

  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(stem).toBeVisible();
});

test('build a bouquet with only the keyboard', async ({ page }) => {
  await page.getByText('Medium', { exact: true }).click();
  await page.getByRole('button', { name: 'Tulip', exact: true }).focus();
  await page.keyboard.press('Enter');

  const stem = page.getByRole('button', { name: /^Tulip, / });
  await stem.focus();
  await page.keyboard.press('Shift+ArrowLeft');
  await page.keyboard.press('ArrowDown');
  await expect(stem).toHaveAccessibleName('Tulip, leaning 9 degrees left, 39 cm long');

  await page.keyboard.press('Delete');
  await expect(stem).toHaveCount(0);
});

test('the page never scrolls sideways', async ({ page }) => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('a flower can change color, and the next one matches it', async ({ page }) => {
  await page.getByRole('button', { name: 'Rose', exact: true }).click();
  await page.getByTitle('White').click();
  await page.getByRole('button', { name: 'Rose', exact: true }).click();
  await expect(page.getByRole('button', { name: /^Rose, white, / })).toHaveCount(2);

  await page.getByTitle('White').press('ArrowRight');
  await expect(page.getByRole('button', { name: /^Rose, red, / })).toHaveCount(1);
});

test('every flower name fits its button', async ({ page }) => {
  await page.evaluate(() => document.fonts.ready);
  const findTooWide = () =>
    page.locator('.tray-stem').evaluateAll((buttons) =>
      buttons
        .filter((button) => {
          const name = button.querySelector('span')!;
          const range = document.createRange();
          // Every line of a name should hold whole words, so a one-word name must stay on one line.
          range.selectNodeContents(name);
          return new Set([...range.getClientRects()].map(({ top }) => top)).size > name.textContent!.split(' ').length;
        })
        .map((button) => button.textContent),
    );
  await forEachShelf(page, async () => expect(await findTooWide()).toEqual([]));
});

test('selecting a flower never resizes the stage, which would make a drag jump', async ({ page }) => {
  await page.getByRole('button', { name: 'Rose', exact: true }).click();
  const stage = page.locator('.stage');
  await expect(page.getByTitle('White')).toBeVisible();
  const sizeWhenSelected = await stage.boundingBox();

  await stage.click({ position: { x: 75, y: 90 } });
  await expect(page.getByTitle('White')).toHaveCount(0);
  expect((await stage.boundingBox())!.height).toBe(sizeWhenSelected!.height);
});

test('every shelf fits on one screen, so nobody has to scroll to find a flower or a vase', async ({ page }) => {
  await page.setViewportSize(page.viewportSize()!.width < 600 ? { width: 390, height: 844 } : { width: 1280, height: 800 });
  await forEachShelf(page, () => expect(page.locator('.places')).toBeInViewport({ ratio: 1 }));
});

test('pointing at a rule lights up its stems and fades the rest', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones arrange the flowers, so they show no Height rule');
  await page.getByRole('button', { name: 'Peony', exact: true }).click();
  await page.getByRole('button', { name: 'Leaves', exact: true }).click();
  await page.getByRole('button', { name: 'Salal', exact: true }).click();
  await expect(page.locator('.stem.faded')).toHaveCount(0);
  await page.getByRole('button', { name: /^Height/ }).focus();
  await expect(page.locator('.stem.faded')).toHaveCount(1);
});

test('an ikebana bowl is scored by the chosen school and stays out of the bouquet bar', async ({ page }) => {
  await page.goto('./#/ikebana/sogetsu-upright');
  await page.getByRole('button', { name: 'Curly willow', exact: true }).click();
  const stem = page.getByRole('button', { name: /^Curly willow, / }).last();
  await stem.focus();
  for (let i = 0; i < 7; i++) await page.keyboard.press('Shift+ArrowDown');
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowLeft');
  await expect(stem).toHaveAccessibleName('Curly willow, leaning 15 degrees left, 54 cm long');

  const tip = page.locator('.score-tip');
  await expect(tip).toHaveText('Sogetsu builds on three main stems. Add 2 more.');
  await page.getByText('Ohara, upright').click();
  await expect(tip).toHaveText('Shu is 54 cm. Ohara would trim it to about 36 cm.');

  await page.getByRole('link', { name: 'Bouquet bar' }).click();
  await expect(page.getByRole('heading', { name: 'Bouquet bar' })).toBeAttached();
  await expect(page.locator('.stem')).toHaveCount(0);
});

test('a flower behind others can be reached by tapping again, or by showing its row', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones have no rows');
  for (const name of ['Rose', 'Sunflower', 'Peony']) await page.getByRole('button', { name, exact: true }).click();
  await page.getByText('Medium', { exact: true }).click();
  await page.getByRole('button', { name: 'Carnation', exact: true }).click();

  const carnation = page.getByRole('button', { name: /^Carnation, / });
  const peony = page.getByRole('button', { name: /^Peony, / });
  const centerOf = async (stem: typeof peony) => {
    const box = (await stem.locator('.stem-ring').boundingBox())!;
    return [box.x + box.width / 2, box.y + box.height / 2] as const;
  };
  const hidden = await centerOf(carnation);
  await page.mouse.move(...(await centerOf(peony)));
  await page.mouse.down();
  await page.mouse.move(...hidden, { steps: 5 });
  await page.mouse.up();
  await page.waitForTimeout(400);

  const spot = await centerOf(peony);
  await page.mouse.click(...spot);
  await expect(carnation).toHaveAttribute('aria-pressed', 'true');
  await expect(peony).toHaveClass(/faded/);

  await page.getByRole('button', { name: 'Middle', exact: true }).click();
  await page.mouse.click(...(await centerOf(carnation)));
  await expect(carnation).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.stem.out')).toHaveCount(3);
});

test('a phone on its side still shows every flower picture', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  const smallest = () =>
    page.locator('.places .portrait').evaluateAll((pictures) => Math.min(...pictures.map((picture) => picture.getBoundingClientRect().height)));
  expect(await smallest()).toBeGreaterThan(40);
  await page.getByRole('button', { name: 'In season only' }).click();
  expect(await smallest()).toBeGreaterThan(40);

  await page.getByRole('button', { name: 'Vases', exact: true }).click();
  await page.locator('.places button').last().click();
  await expect(page.locator('.places button').last()).toHaveAttribute('aria-pressed', 'true');
});
