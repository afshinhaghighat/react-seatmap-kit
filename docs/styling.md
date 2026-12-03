# Styling and theming

Import the default stylesheet once:

```ts
import 'react-seatmap-kit/styles.css';
```

Then theme with **CSS custom properties**. You rarely need to override selectors.

## CSS variables

Set them on `.rsk-picker` (or on a standalone `.rsk-map`, `.rsk-list`, `.rsk-summary`, `.rsk-legend`). Use a selector at least as specific as `.rsk-picker.rsk-picker` or a wrapper class so your values win over the defaults.

| Variable | Default | Used for |
| --- | --- | --- |
| `--rsk-font` | `inherit` | Font family |
| `--rsk-text` / `--rsk-muted` | `#1c1b22` / `#5d5b68` | Text, labels |
| `--rsk-surface` / `--rsk-surface-2` | `#fff` / `#f4f3f8` | Cards, buttons / subtle fills |
| `--rsk-border` | `#d9d7e2` | Borders |
| `--rsk-accent` / `--rsk-accent-contrast` | `#4b3fd1` / `#fff` | Active tab, selected list seat |
| `--rsk-focus` | `#ff8a00` | Focus rings (map and list) |
| `--rsk-radius` | `10px` | Card corners |
| `--rsk-map-height` | `clamp(320px, 60vh, 640px)` | Maximum map height (the map keeps the venue's aspect ratio) |
| `--rsk-map-bg` | `var(--rsk-surface-2)` | Map background (any `background` value, gradients welcome) |
| `--rsk-stage-fill` / `--rsk-stage-text` | `#2b2840` / `#fff` | Stage block |
| `--rsk-seat-available-fill` / `-stroke` | `#fff` / `#4b3fd1` | Available seats (stroke is overridden by `priceTiers[].color`) |
| `--rsk-seat-selected-fill` / `-glyph` | accent / `#fff` | Selected seats and check mark |
| `--rsk-seat-unavailable-fill` / `-stroke` / `-glyph` | greys | Unavailable seats and cross |
| `--rsk-seat-invalid-fill` / `-stroke` / `-glyph` | reds | Selected-then-sold seats |
| `--rsk-warning-bg` / `-text` / `-border` | ambers | Message area |

## Examples

**Brand colours**

```css
.checkout .rsk-picker {
  --rsk-accent: #e4002b;
  --rsk-seat-selected-fill: #e4002b;
  --rsk-focus: #0057ff;
  --rsk-radius: 4px;
  --rsk-font: 'Söhne', system-ui, sans-serif;
}
```

**Velvet theme** (as in the demo)

```css
.velvet .rsk-picker.rsk-picker {
  --rsk-text: #f6eaf1;
  --rsk-surface: #2c1425;
  --rsk-surface-2: #1b0a16;
  --rsk-border: #4c2741;
  --rsk-accent: #e3b04b;
  --rsk-accent-contrast: #2a0a1f;
  --rsk-seat-available-fill: #2c1425;
  --rsk-seat-selected-fill: #e3b04b;
  --rsk-seat-selected-glyph: #2a0a1f;
  --rsk-stage-fill: #e3b04b;
  --rsk-stage-text: #2a0a1f;
  --rsk-map-bg: radial-gradient(ellipse at 50% 0%, #4a1a3c, #1b0a16 70%);
}
```

## Dark mode

A built-in dark palette is applied with `data-rsk-theme="dark"` on the picker or any ancestor:

```tsx
<div data-rsk-theme={prefersDark ? 'dark' : 'light'}>
  <SeatPicker … />
</div>
```

The library doesn't follow `prefers-color-scheme` on its own, so it never fights your app's theme switch.

## Styling hooks (data attributes and classes)

| Element | Selector | Attributes |
| --- | --- | --- |
| Map seat | `.rsk-seat` | `data-seat-id`, `data-status`, `data-tier`, `data-wheelchair` |
| Seat parts | `.rsk-seat__shape`, `.rsk-seat__glyph`, `.rsk-seat__ring` (focus), `.rsk-seat__label`, `.rsk-seat__hit` | |
| List seat | `.rsk-list__seat` | `data-seat-id`, `data-status`, `aria-pressed` |
| Section group (map) | `.rsk-section` | `data-section-id`, `data-dimmed` |
| Summary row | `.rsk-summary__item` | `data-seat-id`, `data-status` |
| Message area | `.rsk-message` | `data-kind="rejection" \| "invalid"` |
| Picker panels | `.rsk-picker__panel` | `data-panel="map" \| "list"`, `data-active` |

`data-status` is one of `available`, `selected`, `unavailable`, `invalid`.

```css
/* Highlight premium seats on hover */
.rsk-seat[data-tier='premium'][data-status='available']:hover .rsk-seat__shape {
  fill: #f3e8ff;
}

/* Bigger focus ring */
.rsk-seat__ring { stroke-width: 4; }
```

If you change shapes, keep the four statuses distinguishable **without colour**.

## Without the default stylesheet

Everything works unstyled except layout. If you skip `styles.css`, give `.rsk-map__svg` a height and `touch-action: none`, hide `.rsk-picker__panel[data-active='false']` on narrow screens, and style the four `data-status` values.
