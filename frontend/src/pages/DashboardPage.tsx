import { useEffect, useState, type FormEvent } from 'react';
import { Search, RotateCcw } from 'lucide-react';
import { getEventsApi, searchEventsApi, type SearchFilters } from '../api/events.api';
import type { EventItem } from '../types';
import { EventCard } from '../components/events/EventCard';
import { BookModal } from '../components/events/BookModal';
import { useAuth } from '../context/AuthContext';

const emptyFilters: SearchFilters = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

export function DashboardPage() {
  const { isAuthenticated } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [filters, setFilters] = useState<SearchFilters>(emptyFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [toast, setToast] = useState('');

  const fetchEvents = async (activeFilters?: SearchFilters) => {
    setLoading(true);
    setError('');
    try {
      const hasFilters =
        activeFilters && Object.values(activeFilters).some((v) => v !== undefined && v !== '');
      const data = hasFilters ? await searchEventsApi(activeFilters) : await getEventsApi();
      setEvents(data);
    } catch {
      setError('Failed to load events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    fetchEvents(filters);
  };

  const handleClear = () => {
    setFilters(emptyFilters);
    fetchEvents();
  };

  const handleBookingSuccess = () => {
    setSelectedEvent(null);
    setToast('Tickets booked successfully!');
    setTimeout(() => setToast(''), 3000);
    fetchEvents(filters);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Upcoming Events</h1>
        <p className="text-sm text-slate-500">Discover and book tickets for live events</p>
      </div>

      {toast && (
        <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-700 font-medium">
          {toast}
        </div>
      )}

      <form
        onSubmit={handleSearch}
        className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
      >
        <input
          type="text"
          placeholder="Search by event name..."
          value={filters.name}
          onChange={(e) => setFilters({ ...filters, name: e.target.value })}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
        />
        <input
          type="text"
          placeholder="Search by venue..."
          value={filters.venue}
          onChange={(e) => setFilters({ ...filters, venue: e.target.value })}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
        />
        <select
          value={filters.category}
          onChange={(e) =>
            setFilters({ ...filters, category: e.target.value as SearchFilters['category'] })
          }
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
        >
          <option value="">All Categories</option>
          <option value="concert">Concert</option>
          <option value="conference">Conference</option>
          <option value="sports">Sports</option>
          <option value="theatre">Theatre</option>
        </select>
        <div className="flex gap-2">
          <input
            type="number"
            min={0}
            placeholder="Min ₹"
            value={filters.minPrice}
            onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
            className="w-1/2 px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="number"
            min={0}
            placeholder="Max ₹"
            value={filters.maxPrice}
            onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
            className="w-1/2 px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <input
          type="date"
          value={filters.startDate}
          onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
        />
        <input
          type="date"
          value={filters.endDate}
          onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
        />
        <button
          type="submit"
          className="flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg cursor-pointer"
        >
          <Search className="w-4 h-4" />
          Search
        </button>
        <button
          type="button"
          onClick={handleClear}
          className="flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Clear
        </button>
      </form>

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading events...</div>
      ) : error ? (
        <div className="text-center py-12 text-red-600">{error}</div>
      ) : events.length === 0 ? (
        <div className="text-center py-12 text-slate-500 bg-white rounded-2xl border border-slate-200">
          No upcoming events match your criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => (
            <EventCard
              key={event._id}
              event={event}
              onBook={(evt) => {
                if (!isAuthenticated) {
                  setToast('Please login first to book tickets.');
                  setTimeout(() => setToast(''), 3500);
                  return;
                }
                setSelectedEvent(evt);
              }}
            />
          ))}
        </div>
      )}

      {selectedEvent && (
        <BookModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onSuccess={handleBookingSuccess}
        />
      )}
    </div>
  );
}
