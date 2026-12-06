import { useEffect, useState } from 'react';
import { Checkout } from './sections/Checkout';
import { Features } from './sections/Features';
import { Hero } from './sections/Hero';
import { Quickstart } from './sections/Quickstart';
import { SchemaLab } from './sections/SchemaLab';
import { NPM, REPO, docs } from './shared';
import { Moon, Sun } from 'lucide-react';

export function App() {
  const [dark, setDark] = useState(() => {
    try {
      const saved = localStorage.getItem('rsk-demo-theme');
      if (saved) return saved === 'dark';
    } catch {
      /* storage blocked */
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    try {
      localStorage.setItem('rsk-demo-theme', dark ? 'dark' : 'light');
    } catch {
      /* storage blocked */
    }
  }, [dark]);

  return (
    <div className="site">
      <a className="skip" href="#checkout">
        Skip to demo
      </a>
      <header className="topbar">
        <a className="topbar__brand" href="#top" aria-label="react-seatmap-kit home">
          <span className="logo" aria-hidden="true" />
          react-seatmap-kit
        </a>
        <nav className="topbar__nav" aria-label="Sections">
          <a href="#checkout">Demo</a>
          <a href="#features">Features</a>
          <a href="#schema">Schema</a>
          <a href="#quickstart">Quickstart</a>
          <a href={`${REPO}#readme`}>Docs</a>
        </nav>
        <div className="topbar__actions">
          <button type="button" className="icon-btn" onClick={() => setDark((d) => !d)} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} aria-pressed={dark}>
            {dark ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
          </button>
          <a className="icon-btn" href={REPO} aria-label="GitHub repository">
            <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true">
              <path
                fill="currentColor"
                d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
              />
            </svg>
          </a>
        </div>
      </header>
      <main id="top">
        <Hero />
        <Checkout siteDark={dark} />
        <Features />
        <SchemaLab />
        <Quickstart />
      </main>
      <footer className="footer">
        <p>
          <span className="logo logo--small" aria-hidden="true" /> react-seatmap-kit · MIT licensed · built by{' '}
          <a href="https://afshin.dev">Afshin Haghighatnia</a>
        </p>
        <p>
          <a href={REPO}>GitHub</a> · <a href={NPM}>npm</a> · <a href={docs('CHANGELOG.md')}>Changelog</a> ·{' '}
          <a href={docs('docs/accessibility.md')}>Accessibility</a> · Icons by <a href="https://lucide.dev">Lucide</a>
        </p>
        <p className="footer__fine">The Lyric Theatre and The Glass Orchard are fictional.</p>
      </footer>
    </div>
  );
}
