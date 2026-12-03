# Accessibility

The picker is designed so that **every customer can choose a seat**: by mouse, touch, keyboard, switch device or screen reader. This guide walks through each path and lists what the library does for you and what stays your responsibility.

## Principles

1. **Two equivalent views.** The SVG map and the HTML list show the same seats with the same rules. The list uses native `<button>` elements, so it works with every assistive technology. Either view alone can complete a selection.
2. **Never colour alone** (WCAG 1.4.1). Each status has its own mark:

   | Status | Map / list mark |
   | --- | --- |
   | available | empty outline (tinted by price tier) |
   | selected | filled, check mark |
   | unavailable | grey, cross; list number struck through |
   | invalid (selected, then sold) | dashed red outline, "!" |
   | wheelchair space | square instead of circle |

3. **Everything is announced.** Seat labels carry section, row, number, price tier, features and status. Selections, removals, refusals and availability changes are announced in a polite live region.
4. **Nothing changes without the user.** Availability changes never silently remove seats; the user (or your app) decides.

## Keyboard walkthrough

The map and the list each form **one Tab stop** (roving tabindex), so a 500-seat venue doesn't mean 500 Tab presses.

| Key | Action |
| --- | --- |
| **Tab** | Move into the map (lands on your first selected seat, or the first available one), then to the zoom buttons, the list, the summary. |
| **← →** | Previous / next seat in the same row. |
| **↑ ↓** | Nearest seat in the row in front / behind. |
| **Home / End** | First / last seat in the row. |
| **Enter / Space** | Select or deselect the focused seat. |

**Select two adjacent seats with the keyboard only** (the first acceptance check):

1. Press **Tab** until focus reaches the seat map. A screen reader says *"Seat map, The Lyric Theatre. Use arrow keys to move between seats and Enter to select."* then the focused seat, e.g. *"Stalls, Row A, Seat 2, Standard £45.00, available"*.
2. Press **Enter**. You hear *"Selected Stalls, Row A, Seat 2. 1 of 4 seats selected."*
3. Press **→**, then **Enter**. *"Selected Stalls, Row A, Seat 3. 2 of 4 seats selected."*
4. Press **Tab** to reach the summary, check the seats and total, then the Continue button.

The same steps work in the list view. On narrow screens, use the **Map / List** toggle; the list is often faster with a screen reader.

Use the **Section** select to narrow the map and list to one section. Focus rings use `--rsk-focus` (orange by default, 3 px).

## Screen readers

- The map is `role="group"` with an accessible name. Each seat is `role="button"` with `aria-pressed` (selected or invalid) and `aria-disabled` (unavailable). Unavailable seats stay focusable so the user can hear *why* they can't be chosen.
- Section labels, row letters and decorative glyphs are `aria-hidden`; the information is in each seat's label instead.
- The list groups seats by section (`<section>` + heading) and row (`role="group"` named *"Stalls, Row F"*).
- Messages that need attention (cap reached, seat not available, seats no longer available) appear visibly in the message area (`role="status"`) and in the live region.

Tested with keyboard only in Chromium and Firefox and with VoiceOver on macOS. Please [open an issue](https://github.com/afshinhaghighat/react-seatmap-kit/issues) if your assistive technology behaves differently.

## Mobile and touch walkthrough

At 390 px wide (the fourth acceptance check):

1. The picker shows one view at a time. **Map** is the default; **List** is one tap away.
2. **Pinch** to zoom and **drag with one finger** to pan. A gesture that moves more than a few pixels **never selects a seat**, even if it starts on one.
3. **Tap** a seat to select exactly one seat. The hit area is larger than the drawn seat (1.3× radius) to make taps easier.
4. **+ / −** zoom in steps. **Fit** resets the viewport to the whole venue, or to the chosen section.
5. Double-tap zoom is disabled so it can't conflict with selecting seats.

The map captures touch gestures inside its frame (`touch-action: none`) so it can pan and zoom. Scroll the page by dragging outside the map, which has a bounded height (`--rsk-map-height`). On desktop, a plain mouse wheel scrolls the page; **Ctrl/⌘ + wheel** or a trackpad pinch zooms the map, and a hint appears if you try to wheel without the modifier.

## Reduced motion

With `prefers-reduced-motion: reduce`, seat colour transitions and hint fades are disabled. Zoom buttons jump without animation by default.

## Your responsibilities

- Give the step a heading and keep the picker inside your page's landmark structure.
- If you replace the built-in summary, keep a visible count, total and per-seat remove buttons.
- Make your Continue button's disabled state explain itself (the demo changes its text to *"Fix your selection to continue"*).
- If you theme the picker, keep a 3:1 contrast ratio between seat outlines and the map background, and 4.5:1 for text.
