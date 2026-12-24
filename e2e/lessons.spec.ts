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
  await expect(page.getByText('Lesson passed. Lovely work!')).toBeAttached();

  await press('Remove');
  await page.reload();
  await expect(done).toHaveCount(4);
  await page.getByRole('link', { name: 'Next: Every stem has a job' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Every stem has a job' })).toBeVisible();
  await expect(done).toHaveCount(0);
});
