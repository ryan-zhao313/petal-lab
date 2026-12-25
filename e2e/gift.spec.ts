import { expect, test } from '@playwright/test';

test('a gift made in one browser opens in another', async ({ page, browser }) => {
  await page.goto('./#/bar');
  for (const name of ['Rose', 'Medium', 'Carnation', 'Leaves', 'Italian ruscus']) {
    await page.locator('.shelf').getByText(name, { exact: true }).click();
  }
  await page.getByRole('button', { name: 'Send as a gift' }).click();
  await page.getByRole('textbox', { name: 'To' }).fill('Zoë');
  await page.getByRole('textbox', { name: 'Note' }).fill('Happy birthday 🎉 <b>friend</b>');
  const hash = await page.getByRole('link', { name: 'Preview' }).getAttribute('href');

  const recipient = await (await browser.newContext()).newPage();
  await recipient.goto(new URL(`./${hash}`, page.url()).href);

  await expect(recipient.getByRole('heading', { name: 'For Zoë' })).toBeVisible();
  await expect(recipient.getByText('Happy birthday 🎉 <b>friend</b>')).toBeVisible();
  await expect(recipient.getByRole('img', { name: /Rose \(1\), Carnation \(1\), Italian ruscus \(1\)/ })).toBeVisible();

  await recipient.getByRole('link', { name: 'Rearrange this one' }).click();
  await expect(recipient.getByRole('button', { name: /^Rose, / })).toBeVisible();
  await recipient.getByRole('link', { name: 'Bouquet bar' }).click();
  await expect(recipient.getByRole('button', { name: /^Rose, / })).toHaveCount(0);
});

test('copying puts the link on the clipboard', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./#/bar');
  await page.getByText('Medium', { exact: true }).click();
  await page.getByRole('button', { name: 'Tulip', exact: true }).click();
  await page.getByRole('button', { name: 'Send as a gift' }).click();
  await page.getByRole('button', { name: 'Copy link' }).click();

  await expect(page.getByText('Link copied')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('/#g=');
});

test('a damaged gift link says what to do', async ({ page }) => {
  await page.goto('./#g=broken');
  await expect(page.getByRole('heading', { name: "This gift link doesn't work" })).toBeVisible();
});
