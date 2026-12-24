import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

test('build a bouquet by pointer and see the score change', async ({ page }) => {
  await page.getByRole('button', { name: 'Rose', exact: true }).click();
  const stem = page.getByRole('button', { name: /^Rose, upright/ });
  const scoreBefore = await page.locator('.score-total strong').textContent();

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
  const tooWide = await page.locator('.tray-stem').evaluateAll((buttons) =>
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
  expect(tooWide).toEqual([]);
});

test('selecting a flower never resizes the stage, which would make a drag jump', async ({ page }) => {
  await page.getByRole('button', { name: 'Rose', exact: true }).click();
  const stage = page.locator('.stage');
  await expect(page.getByTitle('White')).toBeVisible();
  const sizeWhenSelected = await stage.boundingBox();

  await stage.click({ position: { x: 10, y: 150 } });
  await expect(page.getByTitle('White')).toHaveCount(0);
  expect((await stage.boundingBox())!.height).toBe(sizeWhenSelected!.height);
});

test('the season picker leaves room for the first flowers', async ({ page }) => {
  await expect(page.getByLabel('Show')).toBeInViewport();
  for (const name of ['Rose', 'Sunflower', 'Hydrangea']) {
    await expect(page.getByRole('button', { name, exact: true })).toBeInViewport({ ratio: 0.9 });
  }
});
