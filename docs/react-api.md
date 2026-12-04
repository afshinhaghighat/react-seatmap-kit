# React API

`react-seatmap-kit` is **fully controlled**: the parent owns the selected seat IDs, and the picker only reports what the user asked for. Nothing in the library stores the selection.

- [Installation](#installation)
- [Controlled checkout snippet](#controlled-checkout-snippet)
- [`<SeatPicker>`](#seatpicker)
- [Event contract](#event-contract)
- [Composable parts](#composable-parts): `SeatMap`, `SeatList`, `SelectionSummary`, `Legend`, `StatusIcon`, `useViewportZoom`
- [Core functions](#core-functions)
- [Types](#types)

## Installation

```bash
npm install react-seatmap-kit
```

```ts
import { SeatPicker } from 'react-seatmap-kit';
import 'react-seatmap-kit/styles.css'; // once, anywhere in your app
```

Peer dependencies: `react` and `react-dom` ≥ 18. Runtime dependencies: `d3-zoom`, `d3-selection`. Both ESM and CommonJS builds ship with TypeScript declarations. The components are SSR-safe: they render static markup on the server and attach gestures on mount.

## Controlled checkout snippet

```tsx
import { useState } from 'react';
import {
  SeatPicker,
  summarizeSelection,
  indexVenue,
  type AvailabilityBySeatId,
  type Venue,
} from 'react-seatmap-kit';

export function SeatStep({ venue, availability }: { venue: Venue; availability: AvailabilityBySeatId }) {
  const [seatIds, setSeatIds] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  // Same rules the picker uses: can only continue with ≥1 seat and no invalid seats.
  const summary = summarizeSelection(indexVenue(venue), seatIds, availability);

  return (
    <>
      {notice && <p role="alert">{notice}</p>}
      <SeatPicker
        venue={venue}
        availabilityBySeatId={availability}
        selectedSeatIds={seatIds}
        onSelectionChange={(next, meta) => {
          setSeatIds(next);
          analytics.track('seat_' + meta.action, meta);
        }}
        onSelectionInvalidated={(newlyInvalid) => {
          setNotice(`${newlyInvalid.length} of your seats just sold. Please choose again.`);
          // Option A: let the customer remove them (the picker shows them as invalid).
          // Option B: drop them yourself:
          // setSeatIds((ids) => ids.filter((id) => !newlyInvalid.includes(id)));
        }}
        maxSelection={6}
        summaryFooter={
          <button disabled={!summary.canContinue} onClick={() => createHold(seatIds)}>
            Continue
          </button>
        }
      />
    </>
  );
}
```

> Memoise `indexVenue(venue)` with `useMemo` if your venue is large and the component re-renders often.

## `<SeatPicker>`

The all-in-one picker: section selector, Map/List toggle, legend, message area, live region, map and list views, and an optional summary.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `venue` | `Venue` | required | Venue geometry. See [venue-schema.md](./venue-schema.md). |
| `availabilityBySeatId` | `Record<string, 'available' \| 'unavailable'>` | required | Live availability. **Missing seats are treated as unavailable.** |
| `selectedSeatIds` | `readonly string[]` | required | The selection, owned by you. Order is preserved; new seats are appended. |
| `onSelectionChange` | `(nextSeatIds: string[], meta: SelectionChangeMeta) => void` | required | Called when the user selects, deselects or clears. |
| `maxSelection` | `number` | `Infinity` | Cap on selected seats. Further attempts are refused with a visible reason. |
| `onSelectionInvalidated` | `(newlyInvalidSeatIds: string[], allInvalidSeatIds: string[]) => void` | — | Selected seats became unavailable. See [event contract](#event-contract). |
| `onSelectionRejected` | `(rejection: SelectionRejection) => void` | — | A selection attempt was refused (`max-selection`, `unavailable`, `unknown-seat`). |
| `activeSectionId` | `string \| null` | — | Controlled active section. `null` shows all sections. |
| `defaultSectionId` | `string \| null` | `null` | Initial section when uncontrolled. |
| `onActiveSectionChange` | `(id: string \| null) => void` | — | Section selector changed. |
| `view` | `'map' \| 'list'` | — | Controlled view for narrow containers. |
| `defaultView` | `'map' \| 'list'` | `'map'` | Initial view when uncontrolled. |
| `onViewChange` | `(view) => void` | — | Map/List toggle changed. |
| `showSummary` | `boolean` | `true` | Render the built-in `SelectionSummary`. |
| `showLegend` | `boolean` | `true` | Render the legend. |
| `summaryFooter` | `ReactNode` | — | Rendered under the summary total, typically your Continue button. |
| `validate` | `boolean` | `true` | Run `validateVenue` and show a readable error panel instead of a broken map. |
| `wheelZoomWithoutModifier` | `boolean` | `false` | Let a plain mouse wheel zoom. By default only Ctrl/⌘ + wheel (and trackpad pinch) zoom, so the page keeps scrolling. |
| `locale` | `string` | browser | BCP 47 locale for prices. |
| `className` | `string` | — | Extra class on the root. |

**Layout.** The picker is a CSS container. When it is at least **760 px wide** the map and list sit side by side and the Map/List toggle is hidden. Narrower, one view shows at a time.

## Event contract

### `onSelectionChange(nextSeatIds, meta)`

- **When:** synchronously inside the click / key handler that caused it. Exactly once per user action.
- **What:** the complete next selection (not a diff), plus:

```ts
interface SelectionChangeMeta {
  action: 'select' | 'deselect' | 'clear';
  seatId?: string;                                 // the toggled seat (absent for 'clear')
  source: 'map' | 'list' | 'summary' | 'api';
}
```

- **Never fires** for refused attempts or availability changes.
- Both views emit **the same stable IDs** from `venue`; IDs are never generated.

### `onSelectionRejected(rejection)`

- **When:** synchronously, instead of `onSelectionChange`, when a toggle is refused.
- The picker has **already shown** `rejection.message` in its message area and announced it. The current selection is untouched.

```ts
interface SelectionRejection {
  seatId: string;
  reason: 'max-selection' | 'unavailable' | 'unknown-seat';
  message: string; // e.g. "You can select up to 4 seats. Remove a seat to choose Stalls, Row F, Seat 12."
}
```

### `onSelectionInvalidated(newlyInvalidSeatIds, allInvalidSeatIds)`

- **When:** in an effect **after the render** that received the new `availabilityBySeatId` (or a selection containing unknown IDs). Fires once per change, not once per render.
- `newlyInvalidSeatIds`: seats that just became invalid. `allInvalidSeatIds`: every invalid seat still selected.
- The picker **does not remove** invalid seats. It renders them with the `invalid` status in both views, strikes their price out of the total, shows a message and announces it. You choose: let the user remove them, or drop them yourself.
- Deselecting an invalid seat is always allowed.

### Timeline: a seat sells while selected

```
t0  user selects F-12             → onSelectionChange(['F-12'], { action: 'select', ... })
t1  your feed pushes F-12 sold    → you set availabilityBySeatId['F-12'] = 'unavailable'
t1' picker re-renders             → F-12 drawn as invalid, total excludes it
t1" effect after commit           → onSelectionInvalidated(['F-12'], ['F-12'])
t2  user clicks Remove            → onSelectionChange([], { action: 'deselect', source: 'summary', ... })
```

## Composable parts

Use these when you need your own layout. They take the same data props and all use the same selection rules, so mixing them is safe. Pair them with [`toggleSeat`](#core-functions) to enforce the cap and availability.

```tsx
import { SeatMap, SeatList, SelectionSummary, Legend, toggleSeat } from 'react-seatmap-kit';

const onSeat = (id: string) => {
  const r = toggleSeat(seatIds, id, { availability, maxSelection: 4 });
  if (r.ok) setSeatIds(r.nextIds);
  else toast(r.reason);
};

<Legend venue={venue} />
<SeatMap venue={venue} availabilityBySeatId={availability} selectedSeatIds={seatIds} onSeatActivate={onSeat} />
<SeatList venue={venue} availabilityBySeatId={availability} selectedSeatIds={seatIds} onSeatActivate={onSeat} />
<SelectionSummary
  venue={venue}
  availabilityBySeatId={availability}
  selectedSeatIds={seatIds}
  onRemove={(id) => setSeatIds(seatIds.filter((s) => s !== id))}
  onClear={() => setSeatIds([])}
/>
```

### `<SeatMap>`

| Prop | Type | Default | |
| --- | --- | --- | --- |
| `venue`, `availabilityBySeatId`, `selectedSeatIds` | | required | |
| `onSeatActivate` | `(seatId) => void` | required | Tap, click, Enter or Space on a seat. Drags never call it. |
| `activeSectionId` | `string \| null` | — | Dims other sections and fits the active one. |
| `index` | `VenueIndex` | — | Pass a memoised `indexVenue(venue)` to avoid recomputation. |
| `wheelZoomWithoutModifier` | `boolean` | `false` | See above. |
| `labelScaleThreshold` | `number` | `1.75` | Zoom scale at which seat numbers appear. |
| `locale`, `className` | | | |

Zoom range is 1×–8× of the fitted view. Buttons: **+**, **−**, **Fit** (fits the active section, or the whole venue).

### `<SeatList>`

Same data props and `onSeatActivate`, plus `activeSectionId`, `index`, `locale`, `className`. Native `<button aria-pressed>` elements grouped by section and row.

### `<SelectionSummary>`

`venue`, `availabilityBySeatId`, `selectedSeatIds`, `onRemove(seatId)`, optional `onClear()`, `maxSelection`, `index`, `locale`, `className`, `children` (rendered under the total).

### `<Legend>` and `<StatusIcon>`

`<Legend venue locale? className? />` renders seat states and price tiers. `<StatusIcon status wheelchair? />` is the same glyph as an inline SVG, handy for custom legends.

### `useViewportZoom(svgRef, viewportRef, options)`

The hook behind `SeatMap`, exported for custom renderers. Returns `{ zoomIn, zoomOut, fit(bounds?), transform }`. Options: `width`, `height`, `minScale`, `maxScale`, `wheelZoomWithoutModifier`, `onIgnoredWheel`.

## Core functions

Exported from both `react-seatmap-kit` and the framework-free `react-seatmap-kit/core`.

| Function | Purpose |
| --- | --- |
| `validateVenue(json)` | `{ ok: true, venue } \| { ok: false, issues: { path, message }[] }` |
| `assertValidVenue(json)` | Same, but throws a readable error. |
| `indexVenue(venue)` | Lookup tables: `byId`, `ordered`, `tiersById`. |
| `toggleSeat(selected, seatId, { availability, maxSelection?, index? })` | `{ ok: true, nextIds, action } \| { ok: false, nextIds, reason }` |
| `getSeatStatus(id, availability, selected)` | `'available' \| 'selected' \| 'unavailable' \| 'invalid'` |
| `getInvalidSeatIds(selected, availability, index?)` | Selected seats that are unavailable or unknown. |
| `summarizeSelection(index, selected, availability)` | `{ count, totalMinor, currency, items, invalidSeatIds, canContinue }` |
| `formatPrice(minor, currency, locale?)` | Integer minor units → localised string. |
| `describeSeat(ref)` / `seatAccessibleLabel(ref, status, currency, locale?)` | Human and screen-reader labels. |
| `seatBounds(refs, radius)` / `neighbourSeat(refs, id, dir)` | Geometry helpers used for Fit and keyboard navigation. |

## Types

All types are exported: `Venue`, `Section`, `Row`, `Seat`, `SeatFeature`, `PriceTier`, `Stage`, `Availability`, `AvailabilityBySeatId`, `SeatStatus`, `SeatRef`, `SelectionChangeMeta`, `SelectionRejection`, `RejectionReason`, `VenueIndex`, `ValidationIssue`, `ValidationResult`, and each component's `…Props`. See [`src/types.ts`](../src/types.ts).
