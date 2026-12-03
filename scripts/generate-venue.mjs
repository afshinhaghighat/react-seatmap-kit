#!/usr/bin/env node
/**
 * Generates the demo venue fixture: a 3-level proscenium theatre with curved
 * rows, two aisles per row, wheelchair spaces and four price tiers.
 *
 *   node scripts/generate-venue.mjs > examples/venues/lyric-theatre.json
 *
 * The output is deterministic, so seat IDs stay stable across regenerations.
 */
const W = 1000;
const H = 980;
const CX = W / 2;
const CY = 70; // arc centre, just behind the stage
const SEAT_PITCH = 26;
const ROW_PITCH = 28;

const priceTiers = [
  { id: 'premium', name: 'Premium', priceMinor: 6500, color: '#7a3ff2' },
  { id: 'standard', name: 'Standard', priceMinor: 4500, color: '#2f6fdf' },
  { id: 'value', name: 'Value', priceMinor: 2500, color: '#13866f' },
  { id: 'restricted', name: 'Restricted view', priceMinor: 1500, color: '#b4570b' },
];

const ROW_LETTERS = 'ABCDEFGHJKLMNOPQRSTUVWXYZ'; // theatres skip "I"

/**
 * @param {object} cfg
 * @param {string} cfg.id
 * @param {string} cfg.name
 * @param {number} cfg.firstRadius
 * @param {number} cfg.rows
 * @param {number} cfg.spanDeg   half-angle of the arc
 * @param {(rowIndex:number, seatIndex:number, seatCount:number) => string} cfg.tier
 * @param {(rowIndex:number, seatIndex:number, seatCount:number, rows:number) => string[]|undefined} [cfg.features]
 */
function buildSection(cfg) {
  const rows = [];
  for (let ri = 0; ri < cfg.rows; ri++) {
    const radius = cfg.firstRadius + ri * ROW_PITCH;
    const span = (cfg.spanDeg * Math.PI) / 180;
    const slots = Math.floor((radius * 2 * span) / SEAT_PITCH);
    // Two aisles: leave one empty slot at roughly 1/4 and 3/4 of the row.
    const aisleA = Math.round(slots * 0.25);
    const aisleB = Math.round(slots * 0.75);
    const positions = [];
    for (let s = 0; s <= slots; s++) {
      if (s === aisleA || s === aisleB) continue;
      const angle = -span + (s / slots) * 2 * span; // left → right
      positions.push({
        x: +(CX + radius * Math.sin(angle)).toFixed(1),
        y: +(CY + radius * Math.cos(angle)).toFixed(1),
        aisle: s === aisleA - 1 || s === aisleA + 1 || s === aisleB - 1 || s === aisleB + 1 || s === 0 || s === slots,
      });
    }
    const label = ROW_LETTERS[ri];
    const seats = positions.map((p, i) => {
      const extra = cfg.features?.(ri, i, positions.length, cfg.rows) ?? [];
      const features = [...(p.aisle ? ['aisle'] : []), ...extra];
      return {
        id: `${cfg.id}-${label}-${i + 1}`,
        label: String(i + 1),
        x: p.x,
        y: p.y,
        priceTierId: cfg.tier(ri, i, positions.length),
        ...(features.length ? { features } : {}),
      };
    });
    rows.push({ id: `${cfg.id}-${label}`, label, seats });
  }
  return { id: cfg.id, name: cfg.name, rows };
}

const central = (i, n) => i > n * 0.25 && i < n * 0.75;

const venue = {
  schemaVersion: 1,
  id: 'lyric-theatre',
  name: 'The Lyric Theatre',
  currency: 'GBP',
  viewBox: { width: W, height: H },
  seatRadius: 10,
  stage: { x: CX - 170, y: 20, width: 340, height: 60, label: 'Stage' },
  priceTiers,
  sections: [
    buildSection({
      id: 'stalls',
      name: 'Stalls',
      firstRadius: 150,
      rows: 12,
      spanDeg: 50,
      tier: (ri, i, n) => (ri >= 2 && ri <= 8 && central(i, n) ? 'premium' : ri >= 10 ? 'value' : 'standard'),
      features: (ri, i, n, rows) =>
        ri === rows - 1 && (i < 2 || i >= n - 2) ? ['wheelchair', 'step-free'] : ri === rows - 1 && (i === 2 || i === n - 3) ? ['companion', 'step-free'] : undefined,
    }),
    buildSection({
      id: 'dress-circle',
      name: 'Dress Circle',
      firstRadius: 540,
      rows: 6,
      spanDeg: 38,
      tier: (ri, i, n) => (ri <= 2 && central(i, n) ? 'premium' : 'standard'),
    }),
    buildSection({
      id: 'upper-circle',
      name: 'Upper Circle',
      firstRadius: 750,
      rows: 5,
      spanDeg: 30,
      tier: (ri, i, n) => (i < 2 || i >= n - 2 ? 'restricted' : 'value'),
      features: (ri, i, n) => (i < 2 || i >= n - 2 ? ['restricted-view'] : undefined),
    }),
  ],
};

process.stdout.write(JSON.stringify(venue, null, 2) + '\n');
