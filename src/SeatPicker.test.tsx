import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import minimal from '../examples/venues/minimal.json';
import { SeatPicker, type SeatPickerProps } from './SeatPicker';
import type { AvailabilityBySeatId, Venue } from './types';

const venue = minimal as Venue;
const allAvailable: AvailabilityBySeatId = Object.fromEntries(
  venue.sections.flatMap((s) => s.rows.flatMap((r) => r.seats.map((seat) => [seat.id, 'available']))),
);

function Harness({
  initialAvailability,
  onChange,
  onSelectionChange,
  ...rest
}: Partial<SeatPickerProps> & { initialAvailability?: AvailabilityBySeatId; onChange?: (ids: string[]) => void }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [availability, setAvailability] = useState(initialAvailability ?? allAvailable);
  (Harness as any).setAvailability = setAvailability;
  return (
    <SeatPicker
      venue={venue}
      availabilityBySeatId={availability}
      selectedSeatIds={selected}
      {...rest}
      onSelectionChange={(ids, meta) => {
        setSelected(ids);
        onChange?.(ids);
        onSelectionChange?.(ids, meta);
      }}
    />
  );
}

const list = () => within(document.querySelector('[data-rsk="list"]') as HTMLElement);
const map = () => document.querySelector('[data-rsk="map"]') as HTMLElement;
const mapSeat = (id: string) => map().querySelector(`[data-seat-id="${id}"]`) as SVGGElement;

describe('<SeatPicker>', () => {
  it('renders every seat in both the map and the list with accessible labels', () => {
    render(<Harness />);
    expect(map().querySelectorAll('.rsk-seat')).toHaveLength(6);
    expect(list().getAllByRole('button')).toHaveLength(6);
    expect(list().getByRole('button', { name: 'Main, Row A, Seat 2, Standard $25.00, available' })).toBeInTheDocument();
  });

  it('selects from the list and mirrors the state on the map and in the summary', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(<Harness onSelectionChange={onSelectionChange} locale="en-US" />);
    await user.click(list().getByRole('button', { name: /Row A, Seat 2,/ }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(['main-A-2'], { action: 'select', seatId: 'main-A-2', source: 'list' });
    expect(mapSeat('main-A-2')).toHaveAttribute('data-status', 'selected');
    expect(screen.getByTestId('rsk-summary-total')).toHaveTextContent('$25.00');
  });

  it('is operable with the keyboard on the map (roving tabindex + Enter)', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    const tabStops = map().querySelectorAll('.rsk-seat[tabindex="0"]');
    expect(tabStops).toHaveLength(1);
    act(() => (tabStops[0] as SVGGElement).focus());
    await user.keyboard('{Enter}{ArrowRight}{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(['main-A-1', 'main-A-2']);
    expect(document.activeElement).toBe(mapSeat('main-A-2'));
    expect(mapSeat('main-A-2')).toHaveAttribute('tabindex', '0');
  });

  it('refuses seats past maxSelection with a visible reason and keeps the selection', async () => {
    const user = userEvent.setup();
    const onSelectionRejected = vi.fn();
    const onChange = vi.fn();
    render(<Harness maxSelection={1} onSelectionRejected={onSelectionRejected} onChange={onChange} />);
    await user.click(list().getByRole('button', { name: /Row A, Seat 1,/ }));
    await user.click(list().getByRole('button', { name: /Row A, Seat 2,/ }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onSelectionRejected).toHaveBeenCalledWith(expect.objectContaining({ seatId: 'main-A-2', reason: 'max-selection' }));
    expect(screen.getByTestId('rsk-message')).toHaveTextContent('You can select up to 1 seat.');
    expect(screen.getByTestId('rsk-summary-count')).toHaveTextContent('1 of 1 seats selected');
  });

  it('explains why an unavailable seat cannot be selected', async () => {
    const user = userEvent.setup();
    render(<Harness initialAvailability={{ ...allAvailable, 'main-B-2': 'unavailable' }} />);
    const seat = list().getByRole('button', { name: /Row B, Seat 2,.*unavailable/ });
    expect(seat).toHaveAttribute('aria-disabled', 'true');
    await user.click(seat);
    expect(screen.getByTestId('rsk-message')).toHaveTextContent('Main, Row B, Seat 2 is not available.');
  });

  it('emits newly invalidated IDs when a selected seat becomes unavailable, without removing it', async () => {
    const user = userEvent.setup();
    const onSelectionInvalidated = vi.fn();
    const onChange = vi.fn();
    render(<Harness onSelectionInvalidated={onSelectionInvalidated} onChange={onChange} />);
    await user.click(list().getByRole('button', { name: /Row A, Seat 1,/ }));
    await user.click(list().getByRole('button', { name: /Row A, Seat 2,/ }));
    act(() => (Harness as any).setAvailability({ ...allAvailable, 'main-A-1': 'unavailable' }));

    expect(onSelectionInvalidated).toHaveBeenCalledTimes(1);
    expect(onSelectionInvalidated).toHaveBeenCalledWith(['main-A-1'], ['main-A-1']);
    expect(onChange).toHaveBeenLastCalledWith(['main-A-1', 'main-A-2']); // parent still owns it
    expect(mapSeat('main-A-1')).toHaveAttribute('data-status', 'invalid');
    expect(list().getByRole('button', { name: /Row A, Seat 1,.*no longer available/ })).toHaveAttribute('data-status', 'invalid');
    expect(screen.getByTestId('rsk-message')).toHaveTextContent('Main, Row A, Seat 1 is no longer available');

    // Removing it from the summary clears the warning.
    await user.click(screen.getByRole('button', { name: 'Remove Main, Row A, Seat 1' }));
    expect(onChange).toHaveBeenLastCalledWith(['main-A-2']);
    expect(screen.getByTestId('rsk-message')).toBeEmptyDOMElement();
  });

  it('filters both views by section', async () => {
    const user = userEvent.setup();
    const onActiveSectionChange = vi.fn();
    render(<Harness onActiveSectionChange={onActiveSectionChange} />);
    await user.selectOptions(screen.getByLabelText('Section'), 'main');
    expect(onActiveSectionChange).toHaveBeenCalledWith('main');
  });

  it('shows a readable error instead of rendering an invalid venue', () => {
    const bad = { ...venue, currency: 'pounds' } as Venue;
    render(<SeatPicker venue={bad} availabilityBySeatId={{}} selectedSeatIds={[]} onSelectionChange={() => {}} />);
    expect(screen.getByRole('alert')).toHaveTextContent('This venue could not be displayed');
    expect(screen.getByRole('alert')).toHaveTextContent('currency');
  });

  it('removes d3-zoom listeners on unmount', () => {
    const { unmount } = render(<Harness />);
    const svg = map().querySelector('svg') as SVGSVGElement & { __on?: unknown[] };
    expect(svg.__on?.length ?? 0).toBeGreaterThan(0);
    unmount();
    expect(svg.__on?.length ?? 0).toBe(0);
  });
});
