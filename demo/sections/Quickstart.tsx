import { CodeBlock, NPM, REPO, SectionHeading, docs } from '../shared';

const USAGE = `import { useState } from 'react';
import { SeatPicker, validateVenue } from 'react-seatmap-kit';
import 'react-seatmap-kit/styles.css';
import venueJson from './venue.json';

const venue = validateVenue(venueJson);
if (!venue.ok) throw new Error(venue.issues[0].message);

export function SeatStep({ availability, onContinue }) {
  const [seatIds, setSeatIds] = useState<string[]>([]);

  return (
    <SeatPicker
      venue={venue.venue}
      availabilityBySeatId={availability} // { "stalls-F-12": "available", ... }
      selectedSeatIds={seatIds}
      onSelectionChange={setSeatIds}
      maxSelection={6}
      summaryFooter={
        <button onClick={() => onContinue(seatIds)}>Continue</button>
      }
    />
  );
}`;

const COMPOSE = `import { SeatMap, SelectionSummary, toggleSeat } from 'react-seatmap-kit';

// Build your own layout from the parts. toggleSeat() is the same
// rule set the built-in picker uses (cap, availability, deselect).
const onSeat = (id: string) => {
  const r = toggleSeat(seatIds, id, { availability, maxSelection: 4 });
  if (r.ok) setSeatIds(r.nextIds);
  else showToast(r.reason); // 'max-selection' | 'unavailable' | 'unknown-seat'
};

<SeatMap venue={venue} availabilityBySeatId={availability}
         selectedSeatIds={seatIds} onSeatActivate={onSeat} />
<SelectionSummary venue={venue} availabilityBySeatId={availability}
                  selectedSeatIds={seatIds}
                  onRemove={(id) => setSeatIds(seatIds.filter((s) => s !== id))} />`;

export function Quickstart() {
  return (
    <section id="quickstart" className="section" aria-labelledby="quickstart-title">
      <SectionHeading eyebrow="Quickstart" title="From install to seat map in three steps" id="quickstart-title" />
      <ol className="quick">
        <li>
          <span className="quick__n">1</span>
          <div>
            <h3>Install</h3>
            <CodeBlock code="npm install react-seatmap-kit" lang="bash" title="terminal" />
            <p className="control__hint">React 18 or 19 is a peer dependency. d3-zoom and d3-selection are installed with it.</p>
          </div>
        </li>
        <li>
          <span className="quick__n">2</span>
          <div>
            <h3>Describe your venue</h3>
            <p>
              Sections, rows and seats with stable IDs, x/y coordinates and a price tier. See the{' '}
              <a href={docs('docs/venue-schema.md')}>schema reference</a> or the{' '}
              <a href={docs('examples/venues/lyric-theatre.json')}>558-seat example</a>.
            </p>
          </div>
        </li>
        <li>
          <span className="quick__n">3</span>
          <div>
            <h3>Render the picker</h3>
            <CodeBlock code={USAGE} title="SeatStep.tsx" />
          </div>
        </li>
      </ol>
      <details className="compose">
        <summary>Need a custom layout? Compose the parts instead</summary>
        <CodeBlock code={COMPOSE} title="CustomLayout.tsx" />
      </details>
      <div className="cta-band">
        <div>
          <h3>Ready to ship your seat step?</h3>
          <p>MIT licensed, typed, tested with Vitest and Playwright.</p>
        </div>
        <div className="cta-band__links">
          <a className="btn btn--gold" href={REPO}>
            Star on GitHub
          </a>
          <a className="btn btn--ghost-light" href={NPM}>
            View on npm
          </a>
        </div>
      </div>
    </section>
  );
}
