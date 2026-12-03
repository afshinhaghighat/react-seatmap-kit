import { expect, test, type Page } from '@playwright/test';

/** Dispatch a real touch drag through the Chrome DevTools Protocol. */
async function touchDrag(page: Page, from: { x: number; y: number }, to: { x: number; y: number }, steps = 8) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
  for (let i = 1; i <= steps; i++) {
    const p = { x: from.x + ((to.x - from.x) * i) / steps, y: from.y + ((to.y - from.y) * i) / steps };
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [p] });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

async function pinch(page: Page, center: { x: number; y: number }, fromGap: number, toGap: number, steps = 8) {
  const cdp = await page.context().newCDPSession(page);
  const pts = (g: number) => [
    { x: center.x - g / 2, y: center.y, id: 1 },
    { x: center.x + g / 2, y: center.y, id: 2 },
  ];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts(fromGap) });
  for (let i = 1; i <= steps; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts(fromGap + ((toGap - fromGap) * i) / steps) });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

const viewportTransform = (page: Page) => page.locator('#checkout .rsk-map__viewport').getAttribute('transform');
const selectedCount = (page: Page) => page.locator('#checkout [data-rsk="map"] .rsk-seat[data-status="selected"]').count();

test('ACC-4: at 390px a drag or pinch moves the viewport without selecting, a tap selects one seat, Fit resets', async ({ page }) => {
  await page.goto('./');
  const svg = page.locator('#checkout .rsk-map__svg');
  await svg.scrollIntoViewIfNeeded();
  const box = (await svg.boundingBox())!;
  const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };

  // Pinch to zoom in, starting on top of seats.
  await pinch(page, center, 60, 220);
  await expect.poll(() => page.locator('#checkout .rsk-map__svg').getAttribute('data-zoom')).not.toBe('1.00');
  expect(await selectedCount(page)).toBe(0);

  // One-finger drag pans, starting on a seat.
  const before = await viewportTransform(page);
  const seat = page.locator('#checkout [data-rsk="map"] .rsk-seat[data-status="available"]').first();
  const seatBox = await seat.boundingBox();
  const start = seatBox && seatBox.y > box.y && seatBox.y < box.y + box.height ? { x: seatBox.x + seatBox.width / 2, y: seatBox.y + seatBox.height / 2 } : center;
  await touchDrag(page, start, { x: start.x + 80, y: start.y + 60 });
  await expect.poll(() => viewportTransform(page)).not.toBe(before);
  expect(await selectedCount(page)).toBe(0);

  // Fit resets the viewport.
  await page.locator('#checkout').getByRole('button', { name: 'Fit', exact: true }).click();
  await expect.poll(() => viewportTransform(page)).toMatch(/translate\(0,\s?0\) scale\(1\)/);

  // Zoom in with the button so seats are large enough to tap, then tap exactly one seat.
  await page.locator('#checkout').getByRole('button', { name: 'Zoom in' }).click();
  await page.locator('#checkout').getByRole('button', { name: 'Zoom in' }).click();
  const target = await page.evaluate(() => {
    const svgEl = document.querySelector('#checkout .rsk-map__svg')!.getBoundingClientRect();
    for (const el of document.querySelectorAll<SVGGElement>('#checkout [data-rsk="map"] .rsk-seat[data-status="available"]')) {
      const r = el.getBoundingClientRect();
      const cx = r.x + r.width / 2;
      const cy = r.y + r.height / 2;
      if (cx > svgEl.x + 30 && cx < svgEl.right - 30 && cy > svgEl.y + 60 && cy < svgEl.bottom - 30) {
        return { id: el.dataset.seatId!, x: cx, y: cy };
      }
    }
    throw new Error('no tappable seat in view');
  });
  await page.touchscreen.tap(target.x, target.y);
  await expect(page.locator(`#checkout [data-rsk="map"] [data-seat-id="${target.id}"]`)).toHaveAttribute('data-status', 'selected');
  expect(await selectedCount(page)).toBe(1);
  await expect(page.locator('#checkout').getByTestId('rsk-summary-count')).toHaveText('1 of 4 seats selected');
});

test('mobile: Map/List toggle switches views and the list shares the selection', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('#checkout [data-panel="list"]')).toBeHidden();
  await page.locator('#checkout').getByRole('button', { name: 'List', exact: true }).click();
  await expect(page.locator('#checkout [data-panel="list"]')).toBeVisible();
  const first = page.locator('#checkout [data-rsk="list"] [data-seat-id][data-status="available"]').first();
  const id = await first.getAttribute('data-seat-id');
  await first.click();
  await page.locator('#checkout').getByRole('button', { name: 'Map', exact: true }).click();
  await expect(page.locator(`#checkout [data-rsk="map"] [data-seat-id="${id}"]`)).toHaveAttribute('data-status', 'selected');
});
