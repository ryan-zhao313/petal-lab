import { expect, test, type Page } from '@playwright/test';

/** How much of the bottom of the page the in-app browser on an iPhone covers with its own buttons. */
const BROWSER_BUTTONS_PX = 73;

test.beforeEach(async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Only for phones');
  // The part of an iPhone 14 screen that the in-app browser gives to the page.
  await page.setViewportSize({ width: 390, height: 735 });
});

const press = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).first().tap();
const shapeOf = (page: Page) => page.locator('.stem').evaluateAll((stems) => stems.map((stem) => stem.getAttribute('aria-label')));

test('the bench fits above the buttons of the browser', async ({ page }) => {
  await page.goto('./#/bar');
  const hint = (await page.locator('.stage-hint').boundingBox())!;
  const vase = (await page.locator('.stage').boundingBox())!;
  expect(hint.y + hint.height).toBeLessThan(vase.y + vase.height / 2);
  const pager = (await page.locator('.pager').boundingBox())!;
  expect(pager.y + pager.height).toBeLessThanOrEqual(735 - BROWSER_BUTTONS_PX + 5);
});

test('flowers arrange themselves, and one Undo takes back the whole change', async ({ page }) => {
  await page.goto('./#/bar');
  for (const name of ['Rose', 'Rose', 'Sunflower', 'Peony', 'Hydrangea']) await press(page, name);
  const before = await shapeOf(page);
  await press(page, 'Dahlia');
  await expect(page.locator('.stem')).toHaveCount(6);
  await expect(page.getByRole('button', { name: /^Dahlia, / })).toHaveAttribute('aria-pressed', 'true');
  expect((await shapeOf(page)).slice(0, 5)).not.toEqual(before);
  await press(page, 'Undo');
  await expect(page.locator('.stem')).toHaveCount(5);
  expect(await shapeOf(page)).toEqual(before);
});

test('a tap chooses a flower, another tap the one behind it, and a swipe moves nothing', async ({ page }) => {
  await page.goto('./#/bar');
  for (const name of ['Rose', 'Peony', 'Hydrangea', 'Sunflower', 'Dahlia', 'Rose']) await press(page, name);
  await page.locator('.stem[aria-pressed="true"]').press('Escape');
  await page.waitForTimeout(400);
  const before = await shapeOf(page);

  // A spot where two flowers can be touched.
  const spot = await page.locator('.stage').evaluate((stage) => {
    const { left, top, width, height } = stage.getBoundingClientRect();
    for (let y = top; y < top + height; y += 3)
      for (let x = left; x < left + width; x += 3) {
        const stems = new Set(document.elementsFromPoint(x, y).flatMap((element) => element.closest('.stem') ?? []));
        if (stems.size > 1) return { x, y };
      }
    return null;
  });
  const chosen = page.locator('.stem[aria-pressed="true"]');
  await page.touchscreen.tap(spot!.x, spot!.y);
  await expect(chosen).toHaveCount(1);
  const first = await chosen.getAttribute('data-index');
  await page.touchscreen.tap(spot!.x, spot!.y);
  await expect(chosen).not.toHaveAttribute('data-index', first!);

  const devtools = await page.context().newCDPSession(page);
  await devtools.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [spot!] });
  for (const step of [10, 25, 40]) await devtools.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: spot!.x + step, y: spot!.y }] });
  await devtools.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  expect(await shapeOf(page)).toEqual(before);
});

test('only the tools that matter on a phone are offered', async ({ page }) => {
  const tools = page.locator('.tool');
  await page.goto('./#/bar');
  await press(page, 'Rose');
  await expect(tools).toHaveText(['Remove']);
  await page.getByTitle('White').tap();
  await expect(page.getByRole('button', { name: /^Rose, white, / })).toHaveCount(1);
  // Lessons teach where a stem goes, so they keep the leaning tools.
  await page.goto('./#/lessons/spiral-hand-tie');
  for (let i = 0; i < 4; i++) await press(page, 'Rose');
  await expect(tools).toHaveText(['Left', 'Right', 'Trim', 'Longer', 'Flip', 'Remove']);
  await expect(page.locator('.step-bar')).toBeInViewport();
});

for (const path of [
  '',
  'bar',
  'lessons',
  'lessons/right-height',
  'store',
  'store/corner-shop-trio',
  'store/surprise-abc',
  'designs',
  'basics',
  'spot',
  'flowers',
]) {
  test(`every button on #/${path} can be scrolled clear of the browser's own`, async ({ page }) => {
    await page.goto(`./#/${path}`);
    await expect(page.locator('main h1')).toBeAttached();
    const coveredControls = () =>
      page.evaluate((covers) => {
        window.scrollTo(0, document.documentElement.scrollHeight);
        return [...document.querySelectorAll('main a, main button')].flatMap((control) => {
          const { bottom, top, width } = control.getBoundingClientRect();
          return width > 0 && top < innerHeight && bottom > innerHeight - covers ? [control.textContent] : [];
        });
      }, BROWSER_BUTTONS_PX);
    // Pages rise into place as they open.
    await expect.poll(coveredControls).toEqual([]);
  });
}
