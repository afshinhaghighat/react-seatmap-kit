# ADR 0001: D3 owns viewport gestures, React owns seats

- **Status:** Accepted
- **Date:** 2026-12-03
- **Applies to:** `SeatMap`, `useViewportZoom`

## Context

A seat map needs two very different kinds of work:

1. **Seat rendering and state.** Hundreds or thousands of seats, each with a status that changes when the user selects or when availability changes. This must stay in sync with the accessible list view and the parent's controlled selection.
2. **Viewport gestures.** Mouse drag, one-finger pan, two-finger pinch, Ctrl/⌘ + wheel and trackpad pinch, with momentum-free but smooth 60 fps updates, pan and zoom extents, and a clear line between a *tap* (select a seat) and a *drag* (move the map).

Gesture handling has many cross-browser edge cases: touch vs. pointer vs. mouse events, pinch centroid math, wheel delta normalisation across devices, suppressing the click that follows a drag, and passive listener rules. Getting them right from scratch is costly and easy to regress.

## Options considered

| Option | Pros | Cons |
| --- | --- | --- |
| **A. D3 renders everything** (`d3-selection` joins for seats) | One system | Fights React's ownership of the DOM; the accessible list, focus management and controlled state would have to be duplicated imperatively. |
| **B. React state holds the transform**, custom pointer handlers | Pure React | Re-renders every seat on every gesture frame; we would re-implement pinch and wheel math and click suppression. |
| **C. React renders seats, `d3-zoom` owns only the viewport transform** | Mature gesture handling; seats stay declarative; one DOM attribute written per frame | Two systems touch the same SVG; needs a clear boundary and cleanup. |

## Decision

**Option C.**

- React renders the `<svg>`, a viewport `<g>`, and every seat inside it. Seat status comes from props through the shared selection rules.
- `useViewportZoom` attaches `d3-zoom` to the `<svg>` with `d3-selection` in an effect. On each `zoom` event it writes **only** the viewport group's `transform` attribute, directly, without a React state update. React never sets that attribute, so there is no conflict.
- On `end` (gesture finished) the transform is copied into React state once, so derived UI (e.g. showing seat numbers when zoomed) can update without per-frame renders.
- The effect's cleanup calls `selection.on('.zoom', null)`, removing every listener `d3-zoom` registered. A unit test asserts this.
- Configuration chosen for ticketing:
  - `scaleExtent([1, 8])` relative to the fitted view, and a `translateExtent` with 25 % padding so edge seats can be centred but the venue can't be lost.
  - `clickDistance(6)`: a drag of more than 6 px suppresses the following click, so **panning never selects a seat**. `SeatMap` adds its own 8 px pointer-distance guard as a second line of defence.
  - `filter`: plain wheel events are ignored unless `wheelZoomWithoutModifier` is set, so the **page keeps scrolling**; Ctrl/⌘ + wheel and trackpad pinch (reported by browsers as ctrl + wheel) zoom. Double-click/double-tap zoom is disabled because it conflicts with selecting seats.
  - `touch-action: none` on the SVG so the browser hands touch gestures to D3 inside the map frame only.
- Zoom buttons and **Fit** call `zoom.scaleBy` / `zoom.transform` on the same behaviour, so buttons and gestures always agree.

## Consequences

- Smooth gestures with only two small D3 modules as runtime dependencies (`d3-zoom`, `d3-selection`).
- Seat elements, focus, ARIA and the list view stay idiomatic React and are testable with Testing Library.
- The viewport transform isn't React state during a gesture. Code that needs it must use the `transform` returned by `useViewportZoom` (updated at gesture end) or the `data-zoom` attribute.
- Button zooms jump rather than animate, because `d3-transition` isn't bundled. This keeps the dependency tree small and respects reduced-motion by default.

## Follow-up

A separate benchmark project will compare **SVG vs. Canvas** rendering with D3 zoom held constant (to isolate rendering cost), and separately **D3 vs. native pointer/wheel handling** on the same SVG renderer. Any alternative stays experimental until measurements and accessibility checks justify adopting it. The fixture data (`examples/venues/lyric-theatre.json`), selection core and acceptance tests in this repo are designed to be reused there.

## References

- [d3-zoom documentation](https://d3js.org/d3-zoom)
- [d3-selection documentation](https://d3js.org/d3-selection)
