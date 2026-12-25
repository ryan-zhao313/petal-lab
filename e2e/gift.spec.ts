import { expect, test } from '@playwright/test';

/** Made while bouquets could still be sent as gifts. Links like this one are out in the world. */
const SENT =
  'WzEsImNsYXNzaWMtY3lsaW5kZXIiLFsicm9zZSIsImNhcm5hdGlvbiIsInJ1c2N1cyJdLFtbMCwwLDQ2LjVdLFsxLDAsMzguNF0sWzIsLTM1LjEsNDQuM11dLCJab8OrIiwiIiwiSGFwcHkgYmlydGhkYXkg8J-OiSA8Yj5mcmllbmQ8L2I-Il0';

test('a gift sent earlier still opens, and leaves your own bouquet alone', async ({ page }) => {
  await page.goto(`./#g=${SENT}`);
  await expect(page.getByRole('heading', { name: 'For Zoë' })).toBeVisible();
  await expect(page.getByText('Happy birthday 🎉 <b>friend</b>')).toBeVisible();
  await expect(page.getByRole('img', { name: /Rose \(1\), Carnation \(1\), Italian ruscus \(1\)/ })).toBeVisible();

  await page.getByRole('link', { name: 'Rearrange this one' }).click();
  await expect(page.getByRole('button', { name: /^Rose, / })).toBeVisible();
  await page.getByRole('link', { name: 'Bouquet bar' }).click();
  await expect(page.getByRole('button', { name: /^Rose, / })).toHaveCount(0);
});

test('a damaged gift link says what to do', async ({ page }) => {
  await page.goto('./#g=broken');
  await expect(page.getByRole('heading', { name: "This gift link doesn't work" })).toBeVisible();
});
