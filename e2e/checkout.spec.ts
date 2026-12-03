import { expect, test, type Page } from '@playwright/test';

/** Two adjacent available seats in one row, by DOM order of the list view. */
async function findAdjacentPair(page: Page): Promise<[string, string]> {
  return page.evaluate(() => {
    const rows = document.querySelectorAll('#checkout [data-rsk="list"] .rsk-list__seats');
    for (const row of rows) {
      const seats = [...row.querySelectorAll<HTMLElement>('[data-seat-id]')];
      for (let i = 0; i < seats.length - 1; i++) {
        if (seats[i]!.dataset.status === 'available' && seats[i + 1]!.dataset.status === 'available') {
          return [seats[i]!.dataset.seatId!, seats[i + 1]!.dataset.seatId!] as [string, string];
        }
      }
    }
    throw new Error('no adjacent pair');
  });
}

test('ACC-1: select two adjacent seats with only the keyboard and see the same IDs at checkout', async ({ page }) => {
  await page.goto('./');
  const map = page.locator('#checkout [data-rsk="map"]');
  // Tab into the map: the roving tab stop lands on the first available seat.
  const firstSeat = map.locator('.rsk-seat[tabindex="0"]');
  await firstSeat.focus();
  const firstId = await firstSeat.getAttribute('data-seat-id');
  await page.keyboard.press('Enter');

  // Arrow right until the next available seat in the same row.
  let secondId: string | null = null;
  for (let i = 0; i < 10 && !secondId; i++) {
    await page.keyboard.press('ArrowRight');
    const focused = page.locator('#checkout .rsk-seat:focus');
    if ((await focused.getAttribute('data-status')) === 'available') {
      secondId = await focused.getAttribute('data-seat-id');
      await page.keyboard.press('Enter');
    }
  }
  expect(firstId).toBeTruthy();
  expect(secondId).toBeTruthy();

  // Both views agree.
  for (const id of [firstId!, secondId!]) {
    await expect(page.locator(`#checkout [data-rsk="map"] [data-seat-id="${id}"]`)).toHaveAttribute('data-status', 'selected');
    await expect(page.locator(`#checkout [data-rsk="list"] [data-seat-id="${id}"]`)).toHaveAttribute('aria-pressed', 'true');
  }

  // Continue with the keyboard too.
  await page.getByTestId('continue').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('checkout-seat-ids')).toHaveText(`${firstId},${secondId}`);
});

test('ACC-1b: the list view is keyboard operable with native buttons', async ({ page }) => {
  await page.goto('./');
  const [a, b] = await findAdjacentPair(page);
  await page.locator(`#checkout [data-rsk="list"] [data-seat-id="${a}"]`).focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator(`#checkout [data-rsk="list"] [data-seat-id="${b}"]`)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#checkout').getByTestId('rsk-summary-count')).toHaveText('2 of 4 seats selected');
  await page.getByTestId('continue').click();
  await expect(page.getByTestId('checkout-seat-ids')).toHaveText(`${a},${b}`);
});

test('ACC-2: a selected seat that becomes unavailable is reported, shown in both views and blocks checkout', async ({ page }) => {
  await page.goto('./');
  const [a, b] = await findAdjacentPair(page);
  await page.locator(`#checkout [data-rsk="list"] [data-seat-id="${a}"]`).click();
  await page.locator(`#checkout [data-rsk="list"] [data-seat-id="${b}"]`).click();
  await expect(page.getByTestId('continue')).toBeEnabled();

  await page.getByTestId('simulate-update').click(); // sells the first selected seat

  await expect(page.getByTestId('invalid-seat-id')).toContainText(a);
  await expect(page.locator(`#checkout [data-rsk="map"] [data-seat-id="${a}"]`)).toHaveAttribute('data-status', 'invalid');
  await expect(page.locator(`#checkout [data-rsk="list"] [data-seat-id="${a}"]`)).toHaveAttribute('data-status', 'invalid');
  await expect(page.locator('#checkout').getByTestId('rsk-message')).toContainText('no longer available');
  await expect(page.getByTestId('continue')).toBeDisabled();
  await expect(page.getByTestId('event-log')).toContainText('onSelectionInvalidated');
  await expect(page.getByTestId('event-log')).toContainText(a);

  await page.getByRole('button', { name: 'Remove unavailable seats' }).click();
  await expect(page.getByTestId('continue')).toBeEnabled();
  await page.getByTestId('continue').click();
  await expect(page.getByTestId('checkout-seat-ids')).toHaveText(b);
});

test('ACC-5: selecting past the cap shows a reason and keeps the selection', async ({ page }) => {
  await page.goto('./');
  await page.getByLabel('Max seats').selectOption('2');
  const ids = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('#checkout [data-rsk="list"] [data-seat-id][data-status="available"]')].slice(0, 3).map((e) => e.dataset.seatId!),
  );
  // Seat 1 from the map, seat 2 from the list: both views share the same rules.
  await page.locator(`#checkout [data-rsk="map"] [data-seat-id="${ids[0]}"]`).focus();
  await page.keyboard.press('Enter');
  await page.locator(`#checkout [data-rsk="list"] [data-seat-id="${ids[1]}"]`).click();
  await expect(page.locator('#checkout').getByTestId('rsk-summary-count')).toHaveText('2 of 2 seats selected');
  const totalBefore = await page.locator('#checkout').getByTestId('rsk-summary-total').textContent();

  await page.locator(`#checkout [data-rsk="list"] [data-seat-id="${ids[2]}"]`).click();
  await expect(page.locator('#checkout').getByTestId('rsk-message')).toContainText('You can select up to 2 seats');
  await expect(page.locator('#checkout').getByTestId('rsk-summary-count')).toHaveText('2 of 2 seats selected');
  await expect(page.locator('#checkout').getByTestId('rsk-summary-total')).toHaveText(totalBefore!);
  await expect(page.locator(`#checkout [data-rsk="map"] [data-seat-id="${ids[2]}"]`)).toHaveAttribute('data-status', 'available');
  await expect(page.getByTestId('event-log')).toContainText('max-selection');

  // The same stable IDs reach checkout.
  await page.getByTestId('continue').click();
  await expect(page.getByTestId('checkout-seat-ids')).toHaveText(`${ids[0]},${ids[1]}`);
});

test('ACC-3: no console errors on load and the summary uses integer minor units', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'The Lyric Theatre' })).toBeVisible();
  await expect(page.locator('#checkout').getByTestId('rsk-summary-total')).toHaveText('£0.00');
  expect(errors).toEqual([]);
});
