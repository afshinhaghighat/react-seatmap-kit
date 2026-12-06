import { StatusIcon } from 'react-seatmap-kit';
import { SectionHeading, docs } from '../shared';
import { Accessibility, ArrowRight, Palette, Puzzle, SlidersHorizontal, Zap, ZoomIn } from 'lucide-react';

const FEATURES = [
  {
    icon: SlidersHorizontal,
    title: 'Fully controlled',
    body: 'You own selectedSeatIds. The picker only calls onSelectionChange(nextIds), so Redux, Zustand, a server or URL state all work.',
    link: docs('docs/react-api.md'),
    linkText: 'React API',
  },
  {
    icon: Accessibility,
    title: 'Accessible by default',
    body: 'A native-button list mirrors the map. Roving tabindex, arrow keys, Enter/Space, full seat labels and a live region for every change.',
    link: docs('docs/accessibility.md'),
    linkText: 'Accessibility guide',
  },
  {
    icon: ZoomIn,
    title: 'Touch-first zoom',
    body: 'd3-zoom handles pinch, drag and Ctrl/⌘ + wheel. A drag never selects a seat and a tap selects exactly one. Plain wheel still scrolls the page.',
    link: docs('docs/decisions/0001-d3-owns-viewport-gestures.md'),
    linkText: 'Why D3 owns gestures',
  },
  {
    icon: Zap,
    title: 'Live availability',
    body: 'Availability is a separate feed. When a selected seat sells, the picker flags it in both views and fires onSelectionInvalidated. You decide how to reconcile.',
    link: docs('docs/react-api.md#event-contract'),
    linkText: 'Event contract',
  },
  {
    icon: Palette,
    title: 'Theme with CSS variables',
    body: 'Every colour, radius and size is a --rsk-* custom property, and each seat exposes data-status for deeper styling. Dark mode included.',
    link: docs('docs/styling.md'),
    linkText: 'Styling hooks',
  },
  {
    icon: Puzzle,
    title: 'Typed core and parts',
    body: 'Use the all-in-one <SeatPicker>, compose SeatMap, SeatList and SelectionSummary, or run the framework-free core on a server.',
    link: docs('docs/venue-schema.md'),
    linkText: 'Venue schema',
  },
];

export function Features() {
  return (
    <section id="features" className="section" aria-labelledby="features-title">
      <SectionHeading eyebrow="Capabilities" title="Everything a ticketing seat step needs" id="features-title">
        Browsing, selecting and reviewing seats from a venue and availability feed your backend provides. Holds and
        payment stay in your app.
      </SectionHeading>
      <ul className="features">
        {FEATURES.map((f) => (
          <li key={f.title} className="feature">
            <span className="feature__icon" aria-hidden="true">
              <f.icon size={22} strokeWidth={1.8} />
            </span>
            <h3>{f.title}</h3>
            <p>{f.body}</p>
            <a href={f.link}>
              {f.linkText} <ArrowRight size={14} aria-hidden />
            </a>
          </li>
        ))}
      </ul>

      <div className="states">
        <h3>Four seat states, never colour alone</h3>
        <p>Each state has its own shape or glyph, so the map works for colour-blind customers and in greyscale print.</p>
        <ul className="states__list">
          {(
            [
              ['available', 'Available', 'Outlined, tinted by price tier'],
              ['selected', 'Selected', 'Filled with a check mark'],
              ['unavailable', 'Unavailable', 'Greyed with a cross'],
              ['invalid', 'No longer available', 'Dashed red with “!”'],
            ] as const
          ).map(([status, name, desc]) => (
            <li key={status}>
              <StatusIcon status={status} />
              <span>
                <strong>{name}</strong>
                <small>{desc}</small>
              </span>
            </li>
          ))}
          <li>
            <StatusIcon status="available" wheelchair />
            <span>
              <strong>Wheelchair space</strong>
              <small>Square seat, announced to screen readers</small>
            </span>
          </li>
        </ul>
      </div>
    </section>
  );
}
