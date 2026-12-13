import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Calendar, MapPin, Ticket, User, ArrowLeft } from 'lucide-react';
import { getEventByIdApi } from '../api/events.api';
import type { EventItem } from '../types';
import { useAuth } from '../context/AuthContext';
import { BookModal } from '../components/events/BookModal';

export function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showBook, setShowBook] = useState(false);

  const fetchEvent = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await getEventByIdApi(id);
      setEvent(data);
    } catch {
      setError('Event not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const handleBookClick = () => {
    if (!isAuthenticated) {
      toast.error('Please login first to book tickets.');
      return;
    }
    setShowBook(true);
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading event...</div>;
  if (error || !event) return <div className="p-8 text-center text-red-600">{error || 'Event not found'}</div>;

  const isSoldOut = event.seatsAvailable === 0;
  const hasStarted = new Date(event.dateTime) <= new Date();

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-indigo-600 hover:underline mb-6">
        <ArrowLeft className="w-4 h-4" />
        Back to Events
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        {event.imageUrl ? (
          <div className="h-64 sm:h-80 w-full bg-slate-100">
            <img
              src={event.imageUrl}
              alt={event.name}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="h-48 w-full bg-gradient-to-br from-indigo-500 to-purple-600" />
        )}

        <div className="p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase px-3 py-1 rounded-full bg-indigo-100 text-indigo-700">
            {event.category}
          </span>
          <span className="text-xs font-mono text-slate-400">{event.code}</span>
        </div>

        <h1 className="text-3xl font-bold text-slate-900">{event.name}</h1>

        {event.description && (
          <p className="text-slate-700 leading-relaxed">{event.description}</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-600 pt-2">
          <p className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-slate-400" />
            <span>{event.venue}</span>
          </p>
          <p className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span>{new Date(event.dateTime).toLocaleString()}</span>
          </p>
          <p className="flex items-center gap-2">
            <Ticket className="w-4 h-4 text-slate-400" />
            <span>{isSoldOut ? 'Sold out' : `${event.seatsAvailable} seats available`}</span>
          </p>
          {event.organizer && (
            <p className="flex items-center gap-2">
              <User className="w-4 h-4 text-slate-400" />
              <span>Organized by {event.organizer}</span>
            </p>
          )}
        </div>

        <div className="pt-5 border-t border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 block">Ticket Price</span>
            <span className="text-2xl font-bold text-slate-900">₹{event.ticketPrice}</span>
          </div>

          <button
            onClick={handleBookClick}
            disabled={isSoldOut || hasStarted}
            className="px-6 py-2.5 rounded-lg text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed cursor-pointer"
          >
            {hasStarted ? 'Event started' : isSoldOut ? 'Sold out' : 'Book Tickets'}
          </button>
        </div>
        </div>
      </div>

      {showBook && (
        <BookModal
          event={event}
          onClose={() => setShowBook(false)}
          onSuccess={() => {
            setShowBook(false);
            toast.success('Tickets booked successfully!');
            fetchEvent();
          }}
        />
      )}
    </div>
  );
}
