#!/usr/bin/env bash
# Install the packed tarball into a clean consumer project and check that:
#  - the public types resolve under strict TypeScript
#  - the ESM and CJS entry points load in Node
#  - <SeatPicker> server-renders the minimal fixture
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

cd "$ROOT"
[ -f dist/index.js ] || npm run build >/dev/null
TARBALL="$(npm pack --silent --pack-destination "$WORK" | tail -1)"
echo "Packed $TARBALL"

cd "$WORK"
cat > package.json <<'JSON'
{ "name": "rsk-consumer", "private": true, "type": "module" }
JSON
npm install --silent --no-audit --no-fund "./$TARBALL" react@19 react-dom@19 typescript@5 @types/react@19 @types/react-dom@19 >/dev/null
cp "$ROOT/examples/venues/minimal.json" venue.json

cat > tsconfig.json <<'JSON'
{
  "compilerOptions": {
    "target": "ES2022", "module": "NodeNext", "moduleResolution": "NodeNext",
    "jsx": "react-jsx", "strict": true, "noEmit": true, "resolveJsonModule": true, "skipLibCheck": false
  },
  "include": ["check.tsx"]
}
JSON

cat > check.tsx <<'TSX'
import { SeatPicker, validateVenue, type AvailabilityBySeatId, type SelectionChangeMeta } from 'react-seatmap-kit';
import { toggleSeat } from 'react-seatmap-kit/core';
import venueJson from './venue.json' with { type: 'json' };

const result = validateVenue(venueJson);
if (!result.ok) throw new Error('invalid');
const availability: AvailabilityBySeatId = { 'main-A-1': 'available' };
const r = toggleSeat([], 'main-A-1', { availability, maxSelection: 2 });
const onChange = (ids: string[], meta: SelectionChangeMeta) => console.log(ids, meta.source);
export const el = (
  <SeatPicker venue={result.venue} availabilityBySeatId={availability} selectedSeatIds={r.nextIds} onSelectionChange={onChange} maxSelection={2} />
);
TSX
npx tsc -p tsconfig.json
echo "✔ types resolve"

cat > ssr.mjs <<'JS'
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { SeatPicker, validateVenue } from 'react-seatmap-kit';

const require = createRequire(import.meta.url);
const cjs = require('react-seatmap-kit');
const core = require('react-seatmap-kit/core');
if (typeof cjs.SeatPicker !== 'function' || typeof core.toggleSeat !== 'function') throw new Error('CJS exports missing');
const css = readFileSync(require.resolve('react-seatmap-kit/styles.css'), 'utf8');
if (!css.includes('--rsk-accent')) throw new Error('styles.css missing');

const venue = validateVenue(JSON.parse(readFileSync('./venue.json', 'utf8'))).venue;
const html = renderToString(createElement(SeatPicker, {
  venue, availabilityBySeatId: { 'main-A-1': 'available' }, selectedSeatIds: [], onSelectionChange() {},
}));
const seats = (html.match(/class="rsk-seat"/g) || []).length;
if (seats !== 6) throw new Error(`expected 6 seats, got ${seats}`);
console.log(`✔ Smoke test passed: types resolve, ESM and CJS load, SSR rendered ${seats} seats.`);
JS
node ssr.mjs
