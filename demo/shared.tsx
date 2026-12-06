import { useState, type ReactNode } from 'react';
import { indexVenue, validateVenue, type Venue } from 'react-seatmap-kit';
import lyricJson from '../examples/venues/lyric-theatre.json';
import minimalJson from '../examples/venues/minimal.json';
import { Check } from 'lucide-react';

export const REPO = 'https://github.com/afshinhaghighat/react-seatmap-kit';
export const NPM = 'https://www.npmjs.com/package/react-seatmap-kit';
export const docs = (path: string) => `${REPO}/blob/main/${path}`;

function load(json: unknown): Venue {
  // The host validates fixture JSON before rendering (the picker validates again).
  const result = validateVenue(json);
  if (!result.ok) throw new Error('Demo venue is invalid: ' + JSON.stringify(result.issues));
  return result.venue;
}

export const VENUES = {
  lyric: { venue: load(lyricJson), label: 'The Lyric Theatre · 558 seats' },
  studio: { venue: load(minimalJson), label: 'Studio Theatre · 6 seats (minimal JSON)' },
} as const;
export type VenueKey = keyof typeof VENUES;
export const INDEXES = { lyric: indexVenue(VENUES.lyric.venue), studio: indexVenue(VENUES.studio.venue) };
export const MINIMAL_JSON = JSON.stringify(minimalJson, null, 2);

export const THEMES = [
  { id: 'classic', name: 'Classic', swatch: ['#ffffff', '#4b3fd1'] },
  { id: 'velvet', name: 'Velvet', swatch: ['#2a0f24', '#e8c547'] },
  { id: 'garden', name: 'Garden', swatch: ['#f4f8f2', '#1f7a4d'] },
  { id: 'contrast', name: 'High contrast', swatch: ['#ffffff', '#000000'] },
] as const;
export type ThemeId = (typeof THEMES)[number]['id'];

export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="copy-btn"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1400);
        } catch {
          /* clipboard blocked: ignore */
        }
      }}
      aria-label={copied ? 'Copied' : `${label} to clipboard`}
    >
      {copied ? (
        <>
          Copied <Check size={14} strokeWidth={2.5} aria-hidden />
        </>
      ) : (
        label
      )}
    </button>
  );
}

export function CodeBlock({ code, lang = 'tsx', title }: { code: string; lang?: string; title?: string }) {
  return (
    <figure className="code">
      <figcaption className="code__bar">
        <span className="code__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="code__title">{title ?? lang}</span>
        <CopyButton text={code} />
      </figcaption>
      <pre>
        <code>{code}</code>
      </pre>
    </figure>
  );
}

export function SectionHeading({ eyebrow, title, children, id }: { eyebrow: string; title: string; children?: ReactNode; id?: string }) {
  return (
    <header className="section-head">
      <p className="eyebrow">{eyebrow}</p>
      <h2 id={id}>{title}</h2>
      {children && <p className="section-head__lede">{children}</p>}
    </header>
  );
}
