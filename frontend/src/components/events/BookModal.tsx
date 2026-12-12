import { useState, type SyntheticEvent } from 'react';
import { X } from 'lucide-react';
import type { EventItem } from '../../types';
import { bookTicketsApi } from '../../api/events.api';

interface BookModalProps {
  event: EventItem;
  onClose: () => void;
  onSuccess: () => void;
}

export function BookModal({ event, onClose, onSuccess }: BookModalProps) {
  const [ticketsInput, setTicketsInput] = useState('1');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const rawCount = Number(ticketsInput);
  const isWholePositive = Number.isInteger(rawCount) && rawCount >= 1;
  const exceedsSeats = isWholePositive && rawCount > event.seatsAvailable;
  const isValid = isWholePositive && !exceedsSeats;
  const displayTickets = isWholePositive ? rawCount : 1;

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();
    setError('');
    const count = Math.floor(Number(ticketsInput));
    if (!Number.isInteger(count) || count < 1 || count > event.seatsAvailable) {
      setError(`Please enter a whole number between 1 and ${event.seatsAvailable}.`);
      return;
    }
    setLoading(true);
    try {
      await bookTicketsApi(event._id, count);
      onSuccess();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error
          ?.message || 'Booking failed.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-slate-900">Book Tickets</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm font-medium text-slate-800 mb-1">{event.name}</p>
        <p className="text-xs text-slate-500 mb-4">
          {event.venue} • {event.seatsAvailable} seats available
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Number of Tickets
            </label>
            <input
              type="number"
              min={1}
              max={event.seatsAvailable}
              step={1}
              required
              value={ticketsInput}
              onChange={(e) => {
                setError('');
                setTicketsInput(e.target.value);
              }}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {exceedsSeats && (
              <p className="mt-1 text-xs text-red-600">
                Not enough seats available. Only {event.seatsAvailable} seat(s) left.
              </p>
            )}
          </div>

          <div className="bg-slate-50 p-3 rounded-lg flex items-center justify-between">
            <span className="text-sm text-slate-600">Total Price</span>
            <span className="text-lg font-bold text-indigo-600">
              ₹{event.ticketPrice * displayTickets}
            </span>
          </div>

          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !isValid}
              className="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
