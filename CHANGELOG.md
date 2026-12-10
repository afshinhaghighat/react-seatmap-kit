# Changelog

All notable changes to this project are recorded here, one entry per release. Versions follow [Semantic Versioning](https://semver.org): fixes are patch releases and new features are minor releases. While the version is 0.x, breaking changes bump the minor version and are marked **Breaking:**. How releases are made is described in [RELEASING.md](RELEASING.md).

## [0.1.1](https://github.com/afshinhaghighat/react-seatmap-kit/releases/tag/v0.1.1) - 2026-12-10

### Fixes and improvements

- Default theme: the focus ring is now cyan (`#0e7490`) and the message area uses a yellow warning palette. ([#9](https://github.com/afshinhaghighat/react-seatmap-kit/pull/9))

- Demo: refreshed color palette and typography (crimson, plum and seat gold with Montserrat headings). ([#9](https://github.com/afshinhaghighat/react-seatmap-kit/pull/9))

## [0.1.0](https://github.com/afshinhaghighat/react-seatmap-kit/releases/tag/v0.1.0) - 2026-12-03

First public release.

### Added

- `<SeatPicker>`: section selector, Map/List toggle, persistent legend, message
  area, live region, map and list views and an optional `SelectionSummary`.
- Fully controlled API: `venue`, `availabilityBySeatId`, `selectedSeatIds`,
  `maxSelection`, `onSelectionChange(nextIds, meta)`.
- `onSelectionInvalidated(newlyInvalid, allInvalid)` when selected seats become
  unavailable; invalid seats are flagged in both views, never silently removed.
- `onSelectionRejected` with a visible, announced reason for refused selections
  (`max-selection`, `unavailable`, `unknown-seat`).
- `<SeatMap>`: React-rendered SVG seats with `d3-zoom` pan, pinch and
  Ctrl/⌘ + wheel zoom, +/−/Fit controls, tap-vs-drag separation, roving
  tabindex keyboard navigation and listener cleanup on unmount.
- `<SeatList>`: native-button list view sharing the same selection rules.
- `<SelectionSummary>`, `<Legend>`, `<StatusIcon>` and `useViewportZoom`.
- Framework-free core at `react-seatmap-kit/core`: `validateVenue`,
  `assertValidVenue`, `indexVenue`, `toggleSeat`, `getSeatStatus`,
  `getInvalidSeatIds`, `summarizeSelection`, `formatPrice` and label helpers.
- Four colour-independent seat states; wheelchair spaces drawn as squares.
- Prices in integer minor units formatted with `Intl.NumberFormat`.
- Themeable `styles.css` driven by `--rsk-*` custom properties, with a built-in
  dark palette via `data-rsk-theme="dark"`.
- Venue schema v1, a minimal fixture and a 558-seat theatre fixture.
- Documentation: React API and event contract, venue schema, accessibility,
  styling, testing, and ADR 0001 on D3 viewport ownership.
- Demo site on GitHub Pages with a full theatre checkout, live inspector and
  schema lab.
