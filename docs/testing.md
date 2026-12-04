# Testing and acceptance checks

Three layers of tests run in CI on every push and pull request.

| Layer | Command | What it covers |
| --- | --- | --- |
| Unit + component | `npm test` | Selection rules, validation, formatting, keyboard navigation, `<SeatPicker>` behaviour in jsdom, d3-zoom listener cleanup |
| Acceptance (E2E) | `npm run test:e2e` | The real demo build in Chromium: desktop and a 390 px touch device |
| Package smoke test | `npm run smoke` | `npm pack` → install into a clean consumer → type-check the public API → SSR render with `react-dom/server` |

## Reproduce from a clean checkout

```bash
git clone https://github.com/afshinhaghighat/react-seatmap-kit.git
cd react-seatmap-kit
npm ci
npx playwright install --with-deps chromium   # first time only
npm run typecheck
npm test
npm run test:e2e
npm run build && npm run smoke
```

Expected output (abridged):

```
 ✓ src/selection.test.ts (13 tests)
 ✓ src/schema.test.ts (4 tests)
 ✓ src/SeatPicker.test.tsx (9 tests)
 Test Files  3 passed (3)

  ✓ [desktop] ACC-1: select two adjacent seats with only the keyboard and see the same IDs at checkout
  ✓ [desktop] ACC-1b: the list view is keyboard operable with native buttons
  ✓ [desktop] ACC-2: a selected seat that becomes unavailable is reported, shown in both views and blocks checkout
  ✓ [desktop] ACC-3: no console errors on load and the summary uses integer minor units
  ✓ [desktop] ACC-5: selecting past the cap shows a reason and keeps the selection
  ✓ [mobile-390] ACC-4: at 390px a drag or pinch moves the viewport without selecting, a tap selects one seat, Fit resets
  ✓ [mobile-390] mobile: Map/List toggle switches views and the list shares the selection
  7 passed

✔ Smoke test passed: types resolve, ESM and CJS load, SSR rendered 6 seats.
```

## Acceptance criteria → tests

| # | Criterion | Automated in | Manual check in the [live demo](https://afshinhaghighat.github.io/react-seatmap-kit/) |
| --- | --- | --- | --- |
| 1 | Select two adjacent seats using only the keyboard and see the same IDs in the example checkout. | `e2e/checkout.spec.ts` ACC-1, ACC-1b; `SeatPicker.test.tsx` keyboard test | Tab into the map, **Enter**, **→**, **Enter**, Tab to Continue, **Enter**. The review shows *Seat IDs sent to checkout*. |
| 2 | Given a selected seat becomes unavailable, the demo reports the affected ID, updates both views and prevents continuing until the selection is valid. | `e2e/checkout.spec.ts` ACC-2; `SeatPicker.test.tsx` invalidation test | Select two seats, press **Simulate availability update**. The banner lists the seat ID, the seat is dashed red with "!" in the map and list, Continue is disabled until you press **Remove unavailable seats** or remove it in the summary. |
| 3 | Verify the documented quickstart and the main workflow from a clean checkout using the supplied example or fixture. | `npm run smoke` (quickstart import, types, SSR with `examples/venues/minimal.json`); `e2e` ACC-3 | Follow the README quickstart in a new Vite app. |
| 4 | At a 390 px viewport, a drag or pinch changes the viewport without selecting a seat, one tap selects exactly one available seat, and Fit resets the viewport. | `e2e/mobile.spec.ts` ACC-4 (real CDP touch events) | On a phone or in DevTools device mode (390 px): pinch, drag starting on a seat, tap a seat, press **Fit**. |
| 5 | Selecting up to the cap updates the summary and emits the same stable IDs from both views. Attempting another seat shows a visible reason and leaves the selection intact. | `e2e/checkout.spec.ts` ACC-5; `SeatPicker.test.tsx` cap test; `selection.test.ts` | Set **Max seats** to 2, select one seat on the map and one in the list, then try a third. The message reads *"You can select up to 2 seats…"* and the event log shows `onSelectionRejected` with `max-selection`. |

## Notes

- E2E tests build the demo with the GitHub Pages base path and serve it with `vite preview`, so they test exactly what is deployed.
- The mobile project uses `hasTouch` and `isMobile` and sends real touch events through the Chrome DevTools Protocol, because synthetic pointer events don't exercise d3-zoom's touch path.
- The demo's availability is seeded with a deterministic PRNG, so tests are stable.
