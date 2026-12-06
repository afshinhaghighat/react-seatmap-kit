import { useMemo, useState } from 'react';
import {
  SeatPicker,
  describeSeat,
  formatPrice,
  summarizeSelection,
  type AvailabilityBySeatId,
  type SeatPickerView,
  type SelectionChangeMeta,
} from 'react-seatmap-kit';
import { seedAvailability, simulateUpdate } from '../availability';
import { CodeBlock, INDEXES, SectionHeading, THEMES, VENUES, type ThemeId, type VenueKey } from '../shared';
import { ArrowLeft, Zap } from 'lucide-react';

type LogEntry = { id: number; time: string; name: string; detail: string; tone: 'change' | 'invalid' | 'reject' | 'feed' };

const TONE: Record<string, LogEntry['tone']> = {
  onSelectionChange: 'change',
  onSelectionInvalidated: 'invalid',
  onSelectionRejected: 'reject',
};

export function Checkout({ siteDark = false }: { siteDark?: boolean }) {
  const [venueKey, setVenueKey] = useState<VenueKey>('lyric');
  const { venue } = VENUES[venueKey];
  const index = INDEXES[venueKey];
  const [availability, setAvailability] = useState<AvailabilityBySeatId>(() => seedAvailability(VENUES.lyric.venue));
  const [selected, setSelected] = useState<string[]>([]);
  const [maxSelection, setMaxSelection] = useState(4);
  const [theme, setTheme] = useState<ThemeId>('classic');
  const [view, setView] = useState<SeatPickerView>('map');
  const [showLegend, setShowLegend] = useState(true);
  const [showSummary, setShowSummary] = useState(true);
  const [wheelZoom, setWheelZoom] = useState(false);
  const [step, setStep] = useState<'choose' | 'review'>('choose');
  const [tab, setTab] = useState<'controls' | 'events' | 'code'>('controls');
  const [log, setLog] = useState<LogEntry[]>([]);
  const [updates, setUpdates] = useState(0);

  const summary = useMemo(() => summarizeSelection(index, selected, availability), [index, selected, availability]);

  const addLog = (name: string, detail: unknown) =>
    setLog((l) =>
      [
        { id: Date.now() + Math.random(), time: new Date().toLocaleTimeString(), name, detail: JSON.stringify(detail), tone: TONE[name] ?? 'feed' },
        ...l,
      ].slice(0, 30),
    );

  const onSelectionChange = (next: string[], meta: SelectionChangeMeta) => {
    setSelected(next);
    addLog('onSelectionChange', { next, ...meta });
  };

  const switchVenue = (key: VenueKey) => {
    setVenueKey(key);
    setSelected([]);
    setAvailability(seedAvailability(VENUES[key].venue, key === 'studio' ? 3 : 7));
    addLog('venue', key);
  };

  const simulate = () => {
    const { next, taken } = simulateUpdate(availability, selected, 1000 + updates);
    setUpdates((n) => n + 1);
    setAvailability(next);
    addLog('availability feed', { nowUnavailable: taken });
  };

  const removeInvalid = () => {
    const next = selected.filter((id) => !summary.invalidSeatIds.includes(id));
    setSelected(next);
    addLog('host reconciled', { removed: summary.invalidSeatIds, next });
  };

  const code = `import { SeatPicker } from 'react-seatmap-kit';
import 'react-seatmap-kit/styles.css';

function Checkout({ venue, availability }) {
  const [seatIds, setSeatIds] = useState<string[]>(${JSON.stringify(selected.slice(0, 3))});

  return (
    <SeatPicker
      venue={venue}
      availabilityBySeatId={availability}
      selectedSeatIds={seatIds}
      onSelectionChange={(next) => setSeatIds(next)}
      onSelectionInvalidated={(newlyInvalid) => toast(newlyInvalid)}
      maxSelection={${maxSelection}}${view !== 'map' ? `\n      defaultView="${view}"` : ''}${!showLegend ? '\n      showLegend={false}' : ''}${!showSummary ? '\n      showSummary={false}' : ''}${wheelZoom ? '\n      wheelZoomWithoutModifier' : ''}
      locale="en-GB"
    />
  );
}`;

  return (
    <section id="checkout" className="section section--checkout" aria-labelledby="checkout-title">
      <SectionHeading eyebrow="Live demo" title="A complete theatre checkout" id="checkout-title">
        Pick seats on the map or in the list, then sell one from under yourself with <em>Simulate availability
        update</em>. Everything on the right is the data your app receives.
      </SectionHeading>

      <div className="show-card">
        <div className="show-card__poster" aria-hidden="true">
          <span>The</span>
          <strong>Glass Orchard</strong>
        </div>
        <div className="show-card__body">
          <h3>{venue.name}</h3>
          <p>
            <strong>The Glass Orchard</strong> · Saturday 14 March · 7:30 pm
          </p>
          <ol className="steps" aria-label="Checkout steps">
            <li aria-current={step === 'choose' ? 'step' : undefined}>
              <span>1</span> Choose seats
            </li>
            <li aria-current={step === 'review' ? 'step' : undefined}>
              <span>2</span> Review order
            </li>
            <li>
              <span>3</span> Payment <em>(out of scope)</em>
            </li>
          </ol>
        </div>
      </div>

      {step === 'choose' ? (
        <div className="checkout-grid">
          <div className={`stage-frame theme-${theme}`} data-rsk-theme={theme === 'velvet' || (siteDark && theme === 'classic') ? 'dark' : 'light'}>
            {summary.invalidSeatIds.length > 0 && (
              <div className="alert" role="alert" data-testid="invalid-banner">
                <span className="alert__icon" aria-hidden="true">
                  !
                </span>
                <div className="alert__text">
                  <strong>Someone just bought {summary.invalidSeatIds.length === 1 ? 'a seat' : 'seats'} you picked.</strong>
                  <span>
                    {summary.invalidSeatIds.map((id) => {
                      const ref = index.byId.get(id);
                      return (
                        <span key={id} className="chip" data-testid="invalid-seat-id">
                          {ref ? describeSeat(ref) : id} <code>{id}</code>
                        </span>
                      );
                    })}
                  </span>
                </div>
                <button type="button" className="btn btn--small" onClick={removeInvalid}>
                  Remove unavailable seats
                </button>
              </div>
            )}

            <SeatPicker
              key={venueKey}
              venue={venue}
              availabilityBySeatId={availability}
              selectedSeatIds={selected}
              onSelectionChange={onSelectionChange}
              maxSelection={maxSelection}
              view={view}
              onViewChange={setView}
              showLegend={showLegend}
              showSummary={showSummary}
              wheelZoomWithoutModifier={wheelZoom}
              locale="en-GB"
              onActiveSectionChange={(id) => addLog('onActiveSectionChange', id)}
              onSelectionInvalidated={(newly, all) => addLog('onSelectionInvalidated', { newly, all })}
              onSelectionRejected={(r) => addLog('onSelectionRejected', r)}
              summaryFooter={
                <button
                  type="button"
                  className="btn btn--primary btn--block"
                  disabled={!summary.canContinue}
                  onClick={() => setStep('review')}
                  data-testid="continue"
                >
                  {summary.invalidSeatIds.length > 0
                    ? 'Fix your selection to continue'
                    : summary.count === 0
                      ? 'Select seats to continue'
                      : `Continue with ${summary.count} ${summary.count === 1 ? 'seat' : 'seats'} · ${formatPrice(summary.totalMinor, venue.currency, 'en-GB')}`}
                </button>
              }
            />
            {!showSummary && (
              <button
                type="button"
                className="btn btn--primary btn--block"
                disabled={!summary.canContinue}
                onClick={() => setStep('review')}
                data-testid="continue"
              >
                Continue
              </button>
            )}
          </div>

          <aside className="inspector" aria-label="Demo inspector">
            <div className="inspector__tabs" role="tablist" aria-label="Inspector">
              {(
                [
                  ['controls', 'Controls'],
                  ['events', `Events${log.length ? ` · ${log.length}` : ''}`],
                  ['code', 'Code'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  id={`tab-${id}`}
                  aria-selected={tab === id}
                  aria-controls={`panel-${id}`}
                  className="inspector__tab"
                  onClick={() => setTab(id)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div id="panel-controls" role="tabpanel" aria-labelledby="tab-controls" hidden={tab !== 'controls'} className="inspector__panel">
              <fieldset className="control">
                <legend>Availability feed</legend>
                <button type="button" className="btn btn--accent btn--block" onClick={simulate} data-testid="simulate-update">
                  <Zap size={16} aria-hidden /> Simulate availability update
                </button>
                <button
                  type="button"
                  className="btn btn--block"
                  onClick={() => {
                    setAvailability(seedAvailability(venue, venueKey === 'studio' ? 3 : 7));
                    addLog('availability feed', 'reset');
                  }}
                >
                  Reset availability
                </button>
                <p className="control__hint">Sells your first selected seat plus a few others, as another customer would.</p>
              </fieldset>

              <fieldset className="control">
                <legend>Props</legend>
                <label className="control__row">
                  <span>Max seats</span>
                  <select value={maxSelection} onChange={(e) => setMaxSelection(Number(e.target.value))}>
                    {[1, 2, 4, 6, 10].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="control__row">
                  <span>Venue</span>
                  <select value={venueKey} onChange={(e) => switchVenue(e.target.value as VenueKey)}>
                    {(Object.keys(VENUES) as VenueKey[]).map((k) => (
                      <option key={k} value={k}>
                        {VENUES[k].label}
                      </option>
                    ))}
                  </select>
                </label>
                <Toggle label="Legend" checked={showLegend} onChange={setShowLegend} />
                <Toggle label="Built-in summary" checked={showSummary} onChange={setShowSummary} />
                <Toggle label="Wheel zooms without Ctrl/⌘" checked={wheelZoom} onChange={setWheelZoom} />
              </fieldset>

              <fieldset className="control">
                <legend>Theme (CSS variables only)</legend>
                <div className="themes">
                  {THEMES.map((t) => (
                    <button key={t.id} type="button" className="theme-pick" aria-pressed={theme === t.id} onClick={() => setTheme(t.id)}>
                      <span className="theme-pick__swatch" style={{ background: `linear-gradient(135deg, ${t.swatch[0]} 50%, ${t.swatch[1]} 50%)` }} aria-hidden="true" />
                      {t.name}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>

            <div id="panel-events" role="tabpanel" aria-labelledby="tab-events" hidden={tab !== 'events'} className="inspector__panel">
              {log.length === 0 ? (
                <p className="control__hint">Select a seat, hit the cap, or simulate an update to watch callbacks arrive.</p>
              ) : (
                <>
                  <ol className="log" data-testid="event-log">
                    {log.map((e) => (
                      <li key={e.id} data-tone={e.tone}>
                        <div className="log__head">
                          <code className="log__name">{e.name}</code>
                          <span className="log__time">{e.time}</span>
                        </div>
                        <code className="log__detail">{e.detail}</code>
                      </li>
                    ))}
                  </ol>
                  <button type="button" className="btn btn--small" onClick={() => setLog([])}>
                    Clear log
                  </button>
                </>
              )}
            </div>

            <div id="panel-code" role="tabpanel" aria-labelledby="tab-code" hidden={tab !== 'code'} className="inspector__panel">
              <p className="control__hint">This snippet updates as you change the controls.</p>
              <CodeBlock code={code} title="Checkout.tsx" />
            </div>
          </aside>
        </div>
      ) : (
        <div className="review">
          <div className="ticket" aria-labelledby="review-title">
            <div className="ticket__main">
              <p className="eyebrow">Order review</p>
              <h3 id="review-title">Review your order</h3>
              <ul className="ticket__seats">
                {summary.items.map((item) => (
                  <li key={item.seat.id}>
                    <span className="ticket__seat-name">
                      <strong>
                        Row {item.row.label} · Seat {item.seat.label}
                      </strong>
                      <span>
                        {item.section.name} · {item.priceTier?.name}
                      </span>
                    </span>
                    <span className="ticket__price">{formatPrice(item.priceMinor, venue.currency, 'en-GB')}</span>
                  </li>
                ))}
              </ul>
              <p className="ticket__total">
                <span>Total</span> <strong>{formatPrice(summary.totalMinor, venue.currency, 'en-GB')}</strong>
              </p>
            </div>
            <div className="ticket__stub">
              <span className="ticket__admit">Admit {summary.count}</span>
              <span className="ticket__show">The Glass Orchard</span>
              <span className="ticket__date">Sat 14 Mar · 19:30</span>
            </div>
          </div>
          <div className="review__aside">
            <p>
              Seat IDs sent to checkout:
              <br />
              <code data-testid="checkout-seat-ids">{selected.join(',')}</code>
            </p>
            <p className="control__hint">
              The demo ends here. Seat holds, payment and booking confirmation are separate features, out of scope for
              the library.
            </p>
            <button type="button" className="btn" onClick={() => setStep('choose')}>
              <ArrowLeft size={16} aria-hidden /> Back to seats
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="toggle">
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="toggle__track" aria-hidden="true" />
      <span>{label}</span>
    </label>
  );
}
