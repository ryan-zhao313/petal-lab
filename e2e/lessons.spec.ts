import { expect, test } from '@playwright/test';

test('a lesson can be played to the end, and its checks stay', async ({ page }) => {
  await page.goto('./#/lessons/right-height');
  const press = (name: string) => page.getByRole('button', { name, exact: true }).click();
  const done = page.locator('.steps .done');

  await press('Rose');
  await press('Trim');
  await press('Trim');
  await press('Trim');
  await expect(done).toHaveCount(1);
  await press('Carnation');
  await press('Carnation');
  await expect(done).toHaveCount(2);
  await press("Baby's breath");
  await press('Italian ruscus');
  await press('Italian ruscus');
  await expect(page.getByText('Lesson passed.')).toBeAttached();

  await press('Remove');
  await page.reload();
  await expect(done).toHaveCount(4);
  await page.getByRole('link', { name: 'Next: The four stem types' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'The four stem types' })).toBeVisible();
  await expect(done).toHaveCount(0);
});

test('a lesson can start full and be solved by taking stems out', async ({ page }) => {
  await page.goto('./#/lessons/take-some-away');
  const done = page.locator('.steps .done');
  await expect(page.getByText('20 of 25 stems')).toBeVisible();
  for (const name of ['Sunflower', 'Sunflower', 'Anemone', 'Anemone', 'Gerbera daisy', 'Statice']) {
    await expect(done).toHaveCount(0);
    await page
      .getByRole('button', { name: new RegExp(`^${name}, `) })
      .first()
      .focus();
    await page.getByRole('button', { name: 'Remove', exact: true }).click();
  }
  await expect(done).toHaveCount(1);
});

test('a bowl that follows the school is passed and leads to the next one', async ({ page }) => {
  await page.goto('./#/ikebana/sogetsu-upright');
  const place = async (name: string, lean: number, length: number) => {
    await page.getByRole('button', { name, exact: true }).click();
    const stem = page.getByRole('button', { name: new RegExp(`^${name}, `) }).last();
    await stem.focus();
    for (let i = 0; i < 60; i++) {
      const [, degrees = '0', side = '', cm = ''] =
        /(?:leaning (\d+) degrees (left|right))?, (\d+) cm long/.exec((await stem.getAttribute('aria-label')) ?? '') ?? [];
      const now = side === 'left' ? -Number(degrees) : Number(degrees);
      if (Math.abs(now - lean) > 2) await page.keyboard.press(now > lean ? 'ArrowLeft' : 'ArrowRight');
      else if (Math.abs(Number(cm) - length) > 1) await page.keyboard.press(Number(cm) > length ? 'ArrowDown' : 'ArrowUp');
      else break;
    }
  };
  await place('Curly willow', -15, 54);
  await place('Pussy willow', -45, 41);
  await page.getByRole('button', { name: 'Flowers', exact: true }).click();
  await place('Rose', 75, 26);
  await expect(page.getByRole('link', { name: 'Next: Sogetsu, slanting' })).toBeVisible();
});
