<div align="center">

# react-seatmap-kit

**An accessible, zoomable SVG theatre seat picker for React ticketing flows.**

[![CI](https://github.com/afshinhaghighat/react-seatmap-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/afshinhaghighat/react-seatmap-kit/actions/workflows/ci.yml)
[![Pages](https://github.com/afshinhaghighat/react-seatmap-kit/actions/workflows/pages.yml/badge.svg)](https://afshinhaghighat.github.io/react-seatmap-kit/)
[![types](https://img.shields.io/badge/types-TypeScript-3178c6)](./src/types.ts)
[![license](https://img.shields.io/github/license/afshinhaghighat/react-seatmap-kit?color=b91c3c)](./LICENSE)

[**Live demo**](https://afshinhaghighat.github.io/react-seatmap-kit/) ·
[Docs](#documentation) ·
[Quickstart](#quickstart) ·
[API](./docs/react-api.md) ·
[Changelog](./CHANGELOG.md)

<a href="https://afshinhaghighat.github.io/react-seatmap-kit/"><img src="./docs/assets/hero-2026-12.webp" alt="react-seatmap-kit demo site: a crimson velvet theatre hero with a gold seat map illustration" width="100%" /></a>

</div>

## What it is

`react-seatmap-kit` is a React component library for the **"choose your seats"** step of a ticketing checkout. You give it a venue (sections → rows → seats with coordinates and price tiers) and a live availability feed; it renders:

- a **zoomable SVG seat map** (pan, pinch and Ctrl/⌘ + wheel through [`d3-zoom`](https://d3js.org/d3-zoom)),
- a synchronized **accessible list** of the same seats built from native buttons,
- a **section selector**, a **persistent legend** and a **selection summary** with count, total and remove controls,

all driven by **one controlled selection that your app owns**.

## What it's for

Theatres, concert halls, cinemas, stadium blocks and any reserved-seating checkout where you need:

| Need | How the kit handles it |
| --- | --- |
| Your state, your rules | Fully controlled: `selectedSeatIds` in, `onSelectionChange(nextIds)` out. Works with `useState`, Redux, Zustand, a server or the URL. |
| Customers on phones | A drag or pinch moves the map and **never** selects a seat. A tap selects exactly one. A plain mouse wheel still scrolls the page. |
| Customers who don't use a mouse | Roving tabindex, arrow keys, Enter/Space, full seat labels such as *"Stalls, Row F, Seat 12, Premium £65.00, aisle seat, available"*, and a live region announcing every change. |
| Seats that sell while someone is choosing | Availability is a separate feed. A selected seat that sells turns **invalid** in both views and fires `onSelectionInvalidated`. The picker never silently drops it, so you decide how to reconcile. |
| Colour-blind customers | Four seat states with distinct shapes and glyphs (outline, check, cross, "!"), not just colours. Wheelchair spaces are square. |
| Your brand | Every colour, radius and size is a `--rsk-*` CSS custom property, and each seat exposes `data-status` for deeper styling. Dark mode included. |
| Correct money | Prices are integer minor units with an ISO 4217 currency, formatted with `Intl` (JPY → 0 decimals, KWD → 3). |

**Out of scope for this package:** live seat holds, payment and booking confirmation. Those belong to your backend. The kit gives you the selected seat IDs to send to it.

<p align="center">
  <img src="./docs/assets/checkout-2026-12.webp" alt="Desktop checkout: seat map and list side by side, a sold seat flagged in red with a banner, and an inspector panel showing the event log" width="74%" />
  &nbsp;
  <img src="./docs/assets/mobile.webp" alt="Mobile layout at 390px wide with a Map/List toggle" width="22%" />
</p>

## Quickstart

### 1. Install

```bash
npm install react-seatmap-kit
# or: pnpm add react-seatmap-kit / yarn add react-seatmap-kit
```

React 18 or 19 is a peer dependency. `d3-zoom` and `d3-selection` are installed with it. The kit itself is about 7 kB gzipped.

### 2. Describe your venue

```json
{
  "schemaVersion": 1,
  "id": "studio",
  "name": "Studio Theatre",
  "currency": "USD",
  "viewBox": { "width": 200, "height": 120 },
  "stage": { "x": 40, "y": 8, "width": 120, "height": 24, "label": "Stage" },
  "priceTiers": [{ "id": "std", "name": "Standard", "priceMinor": 2500 }],
  "sections": [
    {
      "id": "main",
      "name": "Main",
      "rows": [
        {
          "id": "main-A",
          "label": "A",
          "seats": [
            { "id": "main-A-1", "label": "1", "x": 70, "y": 60, "priceTierId": "std" },
            { "id": "main-A-2", "label": "2", "x": 100, "y": 60, "priceTierId": "std" },
            { "id": "main-A-3", "label": "3", "x": 130, "y": 60, "priceTierId": "std" }
          ]
        }
      ]
    }
  ]
}
```

The full format, rules and a 558-seat example are in [`docs/venue-schema.md`](./docs/venue-schema.md).

### 3. Render the picker

```tsx
import { useState } from 'react';
import { SeatPicker, validateVenue, type AvailabilityBySeatId } from 'react-seatmap-kit';
import 'react-seatmap-kit/styles.css';
import venueJson from './venue.json';

const result = validateVenue(venueJson);
if (!result.ok) throw new Error(result.issues.map((i) => `${i.path}: ${i.message}`).join('\n'));
const venue = result.venue;

export function SeatStep({ availability }: { availability: AvailabilityBySeatId }) {
  const [seatIds, setSeatIds] = useState<string[]>([]);

  return (
    <SeatPicker
      venue={venue}
      availabilityBySeatId={availability} // { "main-A-1": "available", "main-A-2": "unavailable", ... }
      selectedSeatIds={seatIds}
      onSelectionChange={(next) => setSeatIds(next)}
      onSelectionInvalidated={(newlyInvalid) => console.warn('Sold while choosing:', newlyInvalid)}
      maxSelection={6}
      summaryFooter={
        <button disabled={seatIds.length === 0} onClick={() => checkout(seatIds)}>
          Continue
        </button>
      }
    />
  );
}
```

### Worked example and expected output

With the venue above, `availability = { "main-A-1": "available", "main-A-2": "available", "main-A-3": "unavailable" }` and `maxSelection={2}`:

| Action | `onSelectionChange` receives | What the customer sees |
| --- | --- | --- |
| Tab into the map, press **Enter** | `["main-A-1"]`, `{ action: "select", seatId: "main-A-1", source: "map" }` | Seat 1 filled with a check mark; summary "1 of 2 seats selected · $25.00" |
| Press **→**, then **Enter** | `["main-A-1", "main-A-2"]`, `{ action: "select", … }` | Summary "2 of 2 seats selected · $50.00" |
| Click seat 3 | nothing (`onSelectionRejected` gets `{ reason: "unavailable" }`) | "Main, Row A, Seat 3 is not available." |
| Feed changes `main-A-1` to `"unavailable"` | nothing (selection is yours); `onSelectionInvalidated(["main-A-1"], ["main-A-1"])` | Seat 1 dashed red with "!", "Main, Row A, Seat 1 is no longer available. Remove it to continue." |

## How it works

```
 host app                                   react-seatmap-kit
 ─────────                                  ──────────────────
 venue JSON ─────── validateVenue() ──────▶ indexVenue()  (plain TypeScript, no React)
 availability feed ────────────────────┐          │
 selectedSeatIds (your state) ─────────┼──▶ toggleSeat() · getSeatStatus() · summarizeSelection()
                                       │          │  same rules for every view
                                       ▼          ▼
                                 ┌──────────┬──────────┬──────────────────┐
                                 │ SeatMap  │ SeatList │ SelectionSummary │
                                 │ SVG+d3   │ <button> │ count/total/remove│
                                 └──────────┴──────────┴──────────────────┘
                                       │
 onSelectionChange(nextIds, meta) ◀────┘   onSelectionInvalidated(newly, all)   onSelectionRejected(r)
```

- **Venue and availability are separate.** The venue (geometry, IDs, prices) is stable and cacheable; availability changes. Seats missing from the availability map count as unavailable, so a partial feed can never oversell.
- **Selection rules live in plain TypeScript** ([`src/selection.ts`](./src/selection.ts)) and are shared by the map, the list and the summary. They're also exported from `react-seatmap-kit/core` for servers and workers.
- **React owns every seat element. D3 owns only the viewport gesture math.** `d3-zoom` writes a single `transform` on the viewport `<g>`, so panning is smooth without re-rendering 500 seats per frame, and seat state stays declarative. Listeners are removed on unmount. See [ADR 0001](./docs/decisions/0001-d3-owns-viewport-gestures.md).

## Documentation

| Doc | What's inside |
| --- | --- |
| [`docs/react-api.md`](./docs/react-api.md) | Every component and prop, the controlled checkout snippet, the selection and availability **event contract and timing** |
| [`docs/venue-schema.md`](./docs/venue-schema.md) | Venue JSON format, validation rules, a minimal valid venue |
| [`docs/accessibility.md`](./docs/accessibility.md) | Keyboard, screen reader and mobile walkthroughs |
| [`docs/styling.md`](./docs/styling.md) | CSS variables, `data-status` hooks, dark mode, theming examples |
| [`docs/decisions/0001-d3-owns-viewport-gestures.md`](./docs/decisions/0001-d3-owns-viewport-gestures.md) | Why D3 handles viewport gestures and React renders seats |
| [`docs/testing.md`](./docs/testing.md) | How to reproduce every acceptance check |
| [`CHANGELOG.md`](./CHANGELOG.md) | Release notes |

### Exports at a glance

```ts
// Components
import { SeatPicker, SeatMap, SeatList, SelectionSummary, Legend, StatusIcon } from 'react-seatmap-kit';
// Hook
import { useViewportZoom } from 'react-seatmap-kit';
// Framework-free core (also re-exported from the main entry)
import { validateVenue, toggleSeat, getInvalidSeatIds, summarizeSelection, formatPrice } from 'react-seatmap-kit/core';
// Styles
import 'react-seatmap-kit/styles.css';
```

## Live demo

**[afshinhaghighat.github.io/react-seatmap-kit](https://afshinhaghighat.github.io/react-seatmap-kit/)** — a complete theatre checkout for a fictional 558-seat venue with seeded availability. Try:

- selecting seats on the map or in the list (keyboard too),
- **Simulate availability update** to sell a seat you picked and watch Continue lock until you reconcile,
- the **inspector**: change props, switch between four CSS-variable themes, watch the event log and copy the generated code,
- the **schema lab**: edit venue JSON and see `validateVenue()` errors live.

Run it locally:

```bash
git clone https://github.com/afshinhaghighat/react-seatmap-kit.git
cd react-seatmap-kit
npm install
npm run dev        # http://localhost:5173/react-seatmap-kit/
```

## Development

```bash
npm install
npm run dev          # demo with hot reload, imports the library from src/
npm run typecheck    # strict TypeScript
npm test             # Vitest unit + component tests (jsdom)
npm run test:e2e     # Playwright acceptance tests against the built demo (desktop + 390px touch)
npm run build        # library → dist/ (ESM, CJS, .d.ts, styles.css)
npm run smoke        # npm pack → install into a clean consumer → typecheck + SSR render
```

Regenerate the demo venue with `node scripts/generate-venue.mjs > examples/venues/lyric-theatre.json`.

## Known limitations

- **No seat holds, payment or confirmation.** By design; send the selected IDs to your backend.
- **Rendering is SVG.** It is smooth into the low thousands of seats. Very large arenas may want a Canvas renderer; that experiment is planned as a separate benchmark project.
- **Focus does not auto-pan the map.** Keyboard users moving to a seat outside the zoomed viewport should press **Fit** or use the list view, which always shows every seat.
- **Seat numbers on the map appear only when zoomed in** (scale ≥ 1.75) to keep the overview readable. The list and every seat's accessible label always include them.
- Double-tap to zoom is disabled so it can't fight with seat taps. Use pinch or the +/− buttons.

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](./CONTRIBUTING.md).

## Changelog and versions

Every merged change is logged in [CHANGELOG.md](CHANGELOG.md), and each version is tagged with a [GitHub release](https://github.com/afshinhaghighat/react-seatmap-kit/releases). Fixes are patch releases and new features are minor releases; while the version is 0.x, a breaking change is a minor release marked **Breaking:** in the changelog. Each pull request adds a changeset (`npx changeset`); see [RELEASING.md](RELEASING.md).

## License

[MIT](./LICENSE) © [Afshin Haghighatnia](https://afshin.dev)
