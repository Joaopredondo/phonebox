// A sideways swipe inside a Custom HTML widget's frame never reaches the pager; the frame tells the panel, which turns
// the page (and wraps at either end) like a swipe on the pager. A part that keeps sideways moves for itself does not.
const { test, expect } = require('@playwright/test');

test.use({ hasTouch: true });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const html = '<div style="height:50%">free</div><div id="keep" style="height:50%;touch-action:pan-y">own swipes</div>';
    const config = JSON.stringify({
      night: { enabled: false }, rules: [], shortcuts: [],
      pages: [
        { id: 'one', title: 'One', widgets: [{ id: 'h1', type: 'html', x: 0, y: 0, w: 12, h: 6, options: { html } }] },
        { id: 'two', title: 'Two', widgets: [{ id: 'h2', type: 'html', x: 0, y: 0, w: 12, h: 6, options: { html } }] },
        { id: 'three', title: 'Three', widgets: [{ id: 'clock', type: 'clock', x: 0, y: 0, w: 12, h: 6 }] },
      ],
    });
    localStorage.setItem('cfg', config);
    localStorage.setItem('pb-demo-config', config);
  });
  await page.goto('/panel/');
  const frame = await (await page.locator('[data-id="one"] iframe.html-frame').elementHandle()).contentFrame();
  await expect.poll(() => frame.evaluate(() => typeof window.phonebox?.goto)).toBe('function');
  await page.evaluate(() => window.onAppPause(true));
});

const curPage = (page) => page.evaluate(async () => (await import('/panel/main.js')).curPage);

async function swipe(page, id, fy, dx) {
  const b = await page.locator(`[data-id="${id}"] iframe.html-frame`).boundingBox();
  const from = { x: b.x + b.width / 2, y: b.y + b.height * fy };
  const cdp = await page.context().newCDPSession(page);
  const pt = (x) => [{ x: Math.round(x), y: Math.round(from.y), id: 1 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(from.x) });
  for (let i = 1; i <= 6; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(from.x + dx * i / 6) });
    await page.waitForTimeout(16);
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}

test('a swipe inside the frame turns the page both ways', async ({ page }) => {
  await swipe(page, 'one', 0.25, -200);
  await expect.poll(() => curPage(page)).toBe(1);
  await swipe(page, 'two', 0.25, 200);
  await expect.poll(() => curPage(page)).toBe(0);
});

test('a swipe right inside the frame on the first page wraps to the last page', async ({ page }) => {
  await swipe(page, 'one', 0.25, 200);
  await expect.poll(() => curPage(page)).toBe(2);
});

test('a swipe on a part that keeps sideways moves, or a short move, does not turn the page', async ({ page }) => {
  await swipe(page, 'one', 0.75, -200);
  await page.waitForTimeout(400);
  expect(await curPage(page)).toBe(0);
  // a few pixels is a tap, not a swipe
  await swipe(page, 'one', 0.25, -20);
  await page.waitForTimeout(400);
  expect(await curPage(page)).toBe(0);
});
