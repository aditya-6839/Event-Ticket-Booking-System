import { describe, it, expect, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BookModal } from './BookModal';
import type { EventItem } from '../../types';

const sampleEvent: EventItem = {
  _id: '1',
  code: 'ROCK-01',
  name: 'Rock Night',
  venue: 'Arena',
  category: 'concert',
  dateTime: new Date(Date.now() + 86400000).toISOString(),
  ticketPrice: 500,
  seatsAvailable: 5,
};

describe('BookModal', () => {
  it('calculates live total price when ticket count changes', () => {
    render(<BookModal event={sampleEvent} onClose={vi.fn()} onSuccess={vi.fn()} />);

    expect(screen.getByText('₹500')).toBeInTheDocument();

    const input = screen.getByRole('spinbutton');
    fireEvent.change(input, { target: { value: '3' } });

    expect(screen.getByText('₹1500')).toBeInTheDocument();
  });
});
