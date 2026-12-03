import { describe, expect, it } from 'vitest';
import minimal from '../examples/venues/minimal.json';
import lyric from '../examples/venues/lyric-theatre.json';
import { assertValidVenue, validateVenue } from './schema';

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

describe('validateVenue', () => {
  it('accepts the shipped fixtures', () => {
    expect(validateVenue(minimal).ok).toBe(true);
    expect(validateVenue(lyric).ok).toBe(true);
  });

  it('rejects non-objects', () => {
    expect(validateVenue(null)).toMatchObject({ ok: false });
    expect(validateVenue([])).toMatchObject({ ok: false });
  });

  it('collects every problem with a JSON path', () => {
    const bad = clone(minimal) as any;
    bad.currency = 'pounds';
    bad.priceTiers[0].priceMinor = 25.5;
    bad.sections[0].rows[0].seats[1].id = 'main-A-1'; // duplicate
    bad.sections[0].rows[1].seats[0].priceTierId = 'vip'; // unknown tier
    bad.sections[0].rows[1].seats[2].x = 'left';
    const result = validateVenue(bad);
    expect(result.ok).toBe(false);
    const paths = result.issues.map((i) => i.path);
    expect(paths).toEqual(
      expect.arrayContaining([
        'currency',
        'priceTiers[0].priceMinor',
        'sections[0].rows[0].seats[1].id',
        'sections[0].rows[1].seats[0].priceTierId',
        'sections[0].rows[1].seats[2]',
      ]),
    );
  });

  it('assertValidVenue throws a readable error', () => {
    const bad = clone(minimal) as any;
    delete bad.sections;
    expect(() => assertValidVenue(bad)).toThrow(/sections: Expected a non-empty array/);
  });
});
