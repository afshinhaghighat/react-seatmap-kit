import { describe, expect, it } from 'vitest';
import minimal from '../examples/venues/minimal.json';
import {
  describeSeat,
  formatPrice,
  getInvalidSeatIds,
  getSeatStatus,
  indexVenue,
  neighbourSeat,
  seatAccessibleLabel,
  seatBounds,
  summarizeSelection,
  toggleSeat,
} from './selection';
import { assertValidVenue } from './schema';
import type { AvailabilityBySeatId } from './types';

const venue = assertValidVenue(minimal);
const index = indexVenue(venue);
const allAvailable: AvailabilityBySeatId = Object.fromEntries(index.ordered.map((r) => [r.seat.id, 'available']));

describe('toggleSeat', () => {
  it('selects an available seat and appends it', () => {
    const r = toggleSeat(['main-A-1'], 'main-A-2', { availability: allAvailable });
    expect(r).toEqual({ ok: true, nextIds: ['main-A-1', 'main-A-2'], action: 'select' });
  });

  it('deselects a selected seat, even when it is now unavailable', () => {
    const r = toggleSeat(['main-A-1', 'main-A-2'], 'main-A-1', { availability: { 'main-A-2': 'available' } });
    expect(r).toEqual({ ok: true, nextIds: ['main-A-2'], action: 'deselect' });
  });

  it('refuses unavailable seats and seats missing from the availability feed', () => {
    expect(toggleSeat([], 'main-A-1', { availability: { 'main-A-1': 'unavailable' } })).toMatchObject({ ok: false, reason: 'unavailable' });
    expect(toggleSeat([], 'main-A-1', { availability: {} })).toMatchObject({ ok: false, reason: 'unavailable' });
  });

  it('refuses unknown seats when given an index', () => {
    expect(toggleSeat([], 'nope', { availability: { nope: 'available' }, index })).toMatchObject({ ok: false, reason: 'unknown-seat' });
  });

  it('enforces maxSelection and leaves the selection untouched', () => {
    const selected = ['main-A-1', 'main-A-2'];
    const r = toggleSeat(selected, 'main-A-3', { availability: allAvailable, maxSelection: 2 });
    expect(r.ok).toBe(false);
    expect(r.nextIds).toBe(selected);
    if (!r.ok) expect(r.reason).toBe('max-selection');
  });
});

describe('status and invalidation', () => {
  it('derives four distinct statuses', () => {
    const avail: AvailabilityBySeatId = { a: 'available', b: 'unavailable' };
    expect(getSeatStatus('a', avail, [])).toBe('available');
    expect(getSeatStatus('a', avail, ['a'])).toBe('selected');
    expect(getSeatStatus('b', avail, [])).toBe('unavailable');
    expect(getSeatStatus('b', avail, new Set(['b']))).toBe('invalid');
  });

  it('reports selected seats that became unavailable or no longer exist', () => {
    const avail = { ...allAvailable, 'main-A-2': 'unavailable' as const };
    expect(getInvalidSeatIds(['main-A-1', 'main-A-2'], avail)).toEqual(['main-A-2']);
    expect(getInvalidSeatIds(['ghost'], { ghost: 'available' }, index)).toEqual(['ghost']);
  });
});

describe('summarizeSelection', () => {
  it('totals valid seats only and blocks continuing while any seat is invalid', () => {
    const ok = summarizeSelection(index, ['main-A-1', 'main-A-2'], allAvailable);
    expect(ok).toMatchObject({ count: 2, totalMinor: 5000, currency: 'USD', canContinue: true, invalidSeatIds: [] });

    const bad = summarizeSelection(index, ['main-A-1', 'main-A-2'], { ...allAvailable, 'main-A-1': 'unavailable' });
    expect(bad).toMatchObject({ count: 2, totalMinor: 2500, canContinue: false, invalidSeatIds: ['main-A-1'] });
    expect(bad.items[0]!.status).toBe('invalid');
  });

  it('cannot continue with an empty selection', () => {
    expect(summarizeSelection(index, [], allAvailable).canContinue).toBe(false);
  });
});

describe('formatting and labels', () => {
  it('formats integer minor units using the currency exponent', () => {
    expect(formatPrice(4550, 'GBP', 'en-GB')).toBe('£45.50');
    expect(formatPrice(4550, 'JPY', 'en-US')).toBe('¥4,550');
    expect(formatPrice(4550, 'KWD', 'en-US')).toMatch(/4\.550/);
  });

  it('builds ticket-style and accessible labels', () => {
    const ref = index.byId.get('main-B-1')!;
    expect(describeSeat(ref)).toBe('Main, Row B, Seat 1');
    expect(seatAccessibleLabel(ref, 'available', 'USD', 'en-US')).toBe('Main, Row B, Seat 1, Standard $25.00, wheelchair space, available');
    expect(seatAccessibleLabel(ref, 'invalid', 'USD', 'en-US')).toMatch(/selected, no longer available$/);
  });
});

describe('geometry helpers', () => {
  it('computes padded seat bounds', () => {
    expect(seatBounds(index.ordered, 10)).toEqual({ x: 60, y: 50, width: 80, height: 50 });
    expect(seatBounds([], 10)).toBeUndefined();
  });

  it('finds keyboard neighbours within a row and across rows', () => {
    expect(neighbourSeat(index.ordered, 'main-A-1', 'right')).toBe('main-A-2');
    expect(neighbourSeat(index.ordered, 'main-A-1', 'left')).toBeUndefined();
    expect(neighbourSeat(index.ordered, 'main-A-2', 'down')).toBe('main-B-2');
    expect(neighbourSeat(index.ordered, 'main-B-3', 'up')).toBe('main-A-3');
    expect(neighbourSeat(index.ordered, 'main-A-3', 'up')).toBeUndefined();
  });
});
