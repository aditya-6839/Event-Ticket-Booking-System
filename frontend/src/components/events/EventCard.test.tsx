import { describe, it, expect, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { EventCard } from './EventCard';
import type { EventItem } from '../../types';

const baseEvent: EventItem = {
  _id: '1',
  code: 'ROCK-01',
  name: 'Rock Night',
  venue: 'Arena',
  category: 'concert',
  dateTime: new Date(Date.now() + 86400000).toISOString(),
  ticketPrice: 1000,
  seatsAvailable: 10,
};

describe('EventCard', () => {
  it('enables Book button when seats are available and event is upcoming', () => {
    render(
      <MemoryRouter>
        <EventCard event={baseEvent} onBook={vi.fn()} />
      </MemoryRouter>
    );
    const btn = screen.getByRole('button', { name: 'Book' });
    expect(btn).toBeEnabled();
  });

  it('disables Book button when sold out', () => {
    render(
      <MemoryRouter>
        <EventCard event={{ ...baseEvent, seatsAvailable: 0 }} onBook={vi.fn()} />
      </MemoryRouter>
    );
    const btn = screen.getByRole('button', { name: 'Sold out' });
    expect(btn).toBeDisabled();
  });

  it('disables Book button when event has already started', () => {
    const past = new Date(Date.now() - 86400000).toISOString();
    render(
      <MemoryRouter>
        <EventCard event={{ ...baseEvent, dateTime: past }} onBook={vi.fn()} />
      </MemoryRouter>
    );
    const btn = screen.getByRole('button', { name: 'Event started' });
    expect(btn).toBeDisabled();
  });
});
