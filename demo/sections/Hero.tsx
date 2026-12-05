import { CopyButton, REPO, docs } from '../shared';

const INSTALL = 'npm install react-seatmap-kit';

/** Decorative mini seat map for the hero: pure SVG, no library code. */
function HeroArt() {
  const rows = Array.from({ length: 7 }, (_, r) => {
    const radius = 70 + r * 22;
    const n = 9 + r * 2;
    return Array.from({ length: n }, (_, i) => {
      const a = -0.85 + (i / (n - 1)) * 1.7;
      return { x: 200 + radius * Math.sin(a), y: 30 + radius * Math.cos(a), key: `${r}-${i}` };
    });
  }).flat();
  const taken = new Set([3, 4, 11, 19, 20, 21, 33, 40, 41, 57, 58, 66, 70, 71, 72]);
  const picked = new Set([46, 47]);
  return (
    <svg className="hero__art" viewBox="0 0 400 240" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="spot" cx="50%" cy="0%" r="80%">
          <stop offset="0%" stopColor="#fff1b8" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#fff1b8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d="M 40 0 L 360 0 L 300 240 L 100 240 Z" fill="url(#spot)" />
      <rect x="130" y="8" width="140" height="22" rx="6" className="hero__stage" />
      {rows.map((s, i) => (
        <circle
          key={s.key}
          cx={s.x}
          cy={s.y}
          r={6.5}
          className={picked.has(i) ? 'hero__seat hero__seat--picked' : taken.has(i) ? 'hero__seat hero__seat--taken' : 'hero__seat'}
          style={{ animationDelay: `${(i % 23) * 40}ms` }}
        />
      ))}
    </svg>
  );
}

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__curtain hero__curtain--left" aria-hidden="true" />
      <div className="hero__curtain hero__curtain--right" aria-hidden="true" />
      <div className="hero__inner">
        <div className="hero__copy">
          <p className="hero__badge">React · TypeScript · SVG · d3-zoom</p>
          <h1 id="hero-title">
            Seat pickers your <em>whole audience</em> can use.
          </h1>
          <p className="hero__lede">
            <strong>react-seatmap-kit</strong> is an embeddable theatre seat picker for ticketing flows. A zoomable SVG map
            and an accessible list share one controlled selection, so you own the state and every customer can pick a
            seat by mouse, touch, keyboard or screen reader.
          </p>
          <div className="hero__install">
            <code>
              <span aria-hidden="true">$ </span>
              {INSTALL}
            </code>
            <CopyButton text={INSTALL} />
          </div>
          <div className="hero__cta">
            <a className="btn btn--gold" href="#checkout">
              Try the live demo
            </a>
            <a className="btn btn--ghost-light" href={`${REPO}#readme`}>
              Read the docs
            </a>
            <a className="btn btn--ghost-light" href={REPO}>
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
                />
              </svg>
              GitHub
            </a>
          </div>
          <ul className="hero__facts" aria-label="Highlights">
            <li>
              <strong>~7 kB</strong> gzipped
            </li>
            <li>
              <strong>4</strong> colour-independent seat states
            </li>
            <li>
              <a href={docs('docs/accessibility.md')}>Keyboard &amp; screen reader</a> ready
            </li>
          </ul>
        </div>
        <HeroArt />
      </div>
    </section>
  );
}
