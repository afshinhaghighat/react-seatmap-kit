import { useMemo, useState } from 'react';
import { SeatPicker, validateVenue, type AvailabilityBySeatId } from 'react-seatmap-kit';
import { MINIMAL_JSON, SectionHeading, docs } from '../shared';
import { ArrowRight, CircleCheck, CircleX } from 'lucide-react';

const BROKEN = MINIMAL_JSON.replace('"main-A-2"', '"main-A-1"').replace('"priceMinor": 2500', '"priceMinor": 25.5');

export function SchemaLab() {
  const [text, setText] = useState(MINIMAL_JSON);
  const [selected, setSelected] = useState<string[]>([]);

  const parsed = useMemo(() => {
    try {
      return { json: JSON.parse(text) as unknown, error: null };
    } catch (e) {
      return { json: null, error: (e as Error).message };
    }
  }, [text]);
  const result = useMemo(() => (parsed.error ? null : validateVenue(parsed.json)), [parsed]);
  const availability = useMemo<AvailabilityBySeatId>(() => {
    if (!result?.ok) return {};
    const out: Record<string, 'available'> = {};
    for (const s of result.venue.sections) for (const r of s.rows) for (const seat of r.seats) out[seat.id] = 'available';
    return out;
  }, [result]);
  const seatCount = Object.keys(availability).length;

  return (
    <section id="schema" className="section" aria-labelledby="schema-title">
      <SectionHeading eyebrow="Venue schema" title="Bring your own venue JSON" id="schema-title">
        Venue → sections → rows → seats with stable IDs, coordinates and price tiers. Edit the JSON and{' '}
        <code>validateVenue()</code> checks it live, with a path for every problem.
      </SectionHeading>
      <div className="lab">
        <div className="lab__editor">
          <div className="lab__bar">
            <label htmlFor="venue-json">venue.json</label>
            <div className="lab__actions">
              <button type="button" className="btn btn--small" onClick={() => setText(MINIMAL_JSON)}>
                Valid example
              </button>
              <button type="button" className="btn btn--small" onClick={() => setText(BROKEN)}>
                Break it
              </button>
            </div>
          </div>
          <textarea
            id="venue-json"
            spellCheck={false}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setSelected([]);
            }}
            aria-describedby="venue-status"
          />
        </div>
        <div className="lab__result">
          <div id="venue-status" className="lab__status" data-ok={result?.ok ?? false} role="status">
            {parsed.error ? (
              <>
                <strong>JSON syntax error</strong>
                <span>{parsed.error}</span>
              </>
            ) : result?.ok ? (
              <>
                <strong>
                  <CircleCheck size={16} aria-hidden /> Valid venue
                </strong>
                <span>
                  {result.venue.sections.length} section · {seatCount} seats · {result.venue.currency}
                </span>
              </>
            ) : (
              <>
                <strong>
                  <CircleX size={16} aria-hidden /> {result?.issues.length} {result?.issues.length === 1 ? 'problem' : 'problems'}
                </strong>
                <ul>
                  {result?.issues.map((i, n) => (
                    <li key={n}>
                      <code>{i.path || '(root)'}</code> {i.message}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
          {result?.ok && (
            <div className="lab__preview">
              <SeatPicker
                venue={result.venue}
                availabilityBySeatId={availability}
                selectedSeatIds={selected}
                onSelectionChange={setSelected}
                showLegend={false}
                showSummary={false}
                defaultView="list"
                locale="en-US"
              />
            </div>
          )}
          <a className="icon-link" href={docs('docs/venue-schema.md')}>
            Full schema reference <ArrowRight size={14} aria-hidden />
          </a>
        </div>
      </div>
    </section>
  );
}
