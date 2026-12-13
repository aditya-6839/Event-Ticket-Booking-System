import { Link } from 'react-router-dom';
import { Calendar, MapPin, Ticket } from 'lucide-react';
import type { EventItem } from '../../types';

const categoryColors: Record<EventItem['category'], string> = {
  concert: 'bg-purple-100 text-purple-700',
  conference: 'bg-blue-100 text-blue-700',
  sports: 'bg-emerald-100 text-emerald-700',
  theatre: 'bg-amber-100 text-amber-700',
};

interface EventCardProps {
  event: EventItem;
  onBook: (event: EventItem) => void;
}

export function EventCard({ event, onBook }: EventCardProps) {
  const isSoldOut = event.seatsAvailable === 0;
  const hasStarted = new Date(event.dateTime) <= new Date();
  const disabled = isSoldOut || hasStarted;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between">
      <div>
        {event.imageUrl ? (
          <Link to={`/events/${event._id}`} className="block h-44 w-full overflow-hidden bg-slate-100">
            <img
              src={event.imageUrl}
              alt={event.name}
              className="w-full h-full object-cover hover:scale-105 transition duration-300"
            />
          </Link>
        ) : (
          <Link
            to={`/events/${event._id}`}
            className="block h-44 w-full bg-gradient-to-br from-indigo-500 to-purple-600"
          />
        )}

        <div className="p-5 pb-0">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span
              className={`text-xs font-semibold uppercase px-2.5 py-1 rounded-full ${categoryColors[event.category]}`}
            >
              {event.category}
            </span>
            <span className="text-xs font-mono text-slate-400">{event.code}</span>
          </div>

          <Link to={`/events/${event._id}`} className="block group">
            <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition mb-1.5">
              {event.name}
            </h3>
          </Link>

          {event.description && (
            <p className="text-xs text-slate-500 line-clamp-2 mb-3">{event.description}</p>
          )}

          <div className="space-y-1.5 text-sm text-slate-600 mb-4">
          <p className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
            <span>{event.venue}</span>
          </p>
          <p className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <span>{new Date(event.dateTime).toLocaleString()}</span>
          </p>
          <p className="flex items-center gap-2">
            <Ticket className="w-4 h-4 text-slate-400 shrink-0" />
            <span className={event.seatsAvailable <= 5 && !isSoldOut ? 'text-amber-600 font-medium' : ''}>
              {isSoldOut ? 'Sold out' : `${event.seatsAvailable} seats left`}
            </span>
          </p>
        </div>
        </div>
      </div>

      <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-between">
        <div>
          <span className="text-xs text-slate-400 block">Price</span>
          <span className="text-lg font-bold text-slate-900">₹{event.ticketPrice}</span>
        </div>

        <button
          onClick={() => onBook(event)}
          disabled={disabled}
          className="px-4 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed transition cursor-pointer"
        >
          {hasStarted ? 'Event started' : isSoldOut ? 'Sold out' : 'Book'}
        </button>
      </div>
    </div>
  );
}
