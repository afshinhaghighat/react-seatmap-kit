import type { AvailabilityBySeatId, Venue } from 'react-seatmap-kit';

/** Small deterministic PRNG so the demo looks the same on every load. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Seeded availability: roughly a quarter of seats sold, in small clusters. */
export function seedAvailability(venue: Venue, seed = 7): AvailabilityBySeatId {
  const rand = mulberry32(seed);
  const out: Record<string, 'available' | 'unavailable'> = {};
  for (const section of venue.sections) {
    for (const row of section.rows) {
      let run = 0;
      for (const seat of row.seats) {
        if (run > 0) {
          out[seat.id] = 'unavailable';
          run--;
        } else if (rand() < 0.09) {
          run = Math.floor(rand() * 4); // a booking of 1–4 seats
          out[seat.id] = 'unavailable';
        } else {
          out[seat.id] = 'available';
        }
      }
    }
  }
  return out;
}

/**
 * Simulates another customer buying seats: the first currently selected seat
 * (if any) plus a handful of random available seats become unavailable.
 */
export function simulateUpdate(
  availability: AvailabilityBySeatId,
  selected: readonly string[],
  seed: number,
): { next: AvailabilityBySeatId; taken: string[] } {
  const rand = mulberry32(seed);
  const next: Record<string, 'available' | 'unavailable' | undefined> = { ...availability };
  const taken: string[] = [];
  if (selected[0]) {
    next[selected[0]] = 'unavailable';
    taken.push(selected[0]);
  }
  const free = Object.keys(next).filter((id) => next[id] === 'available' && !selected.includes(id));
  for (let i = 0; i < 8 && free.length; i++) {
    const [id] = free.splice(Math.floor(rand() * free.length), 1);
    next[id!] = 'unavailable';
    taken.push(id!);
  }
  return { next, taken };
}
