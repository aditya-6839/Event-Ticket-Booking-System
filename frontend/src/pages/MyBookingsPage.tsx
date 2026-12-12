import { useEffect, useState } from 'react';
import { Calendar, Ticket } from 'lucide-react';
import { getMyBookingsApi, cancelBookingApi } from '../api/bookings.api';
import type { BookingItem } from '../types';

export function MyBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getMyBookingsApi();
      setBookings(data);
    } catch {
      setError('Failed to load your bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId: string) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await cancelBookingApi(bookingId);
      fetchBookings();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error
          ?.message || 'Failed to cancel booking.';
      alert(msg);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">My Bookings</h1>

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading bookings...</div>
      ) : error ? (
        <div className="text-center py-12 text-red-600">{error}</div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-12 text-slate-500 bg-white rounded-2xl border border-slate-200">
          You have no bookings yet.
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const eventStarted = b.event ? new Date(b.event.dateTime) <= new Date() : true;
            const canCancel = b.status === 'confirmed' && !eventStarted;

            return (
              <div
                key={b._id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-lg font-bold text-slate-900">
                      {b.event?.name || 'Event'}
                    </h3>
                    <span
                      className={`text-xs font-semibold uppercase px-2.5 py-0.5 rounded-full ${
                        b.status === 'confirmed'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>

                  <div className="text-sm text-slate-600 space-y-1">
                    {b.event && (
                      <p className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        <span>
                          {b.event.venue} • {new Date(b.event.dateTime).toLocaleString()}
                        </span>
                      </p>
                    )}
                    <p className="flex items-center gap-1.5">
                      <Ticket className="w-4 h-4 text-slate-400" />
                      <span>
                        {b.tickets} ticket(s) • Total: <strong>₹{b.totalPrice}</strong>
                      </span>
                    </p>
                    <p className="text-xs text-slate-400">
                      Booked on {new Date(b.bookedAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                {canCancel && (
                  <button
                    onClick={() => handleCancel(b._id)}
                    className="px-4 py-2 text-sm font-medium text-red-600 border border-red-200 hover:bg-red-50 rounded-lg cursor-pointer self-start sm:self-center"
                  >
                    Cancel Booking
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
