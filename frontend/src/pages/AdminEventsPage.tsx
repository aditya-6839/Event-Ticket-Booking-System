import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, Armchair } from 'lucide-react';
import {
  getEventsApi,
  createEventApi,
  updateEventApi,
  deleteEventApi,
  addSeatsApi,
  type EventPayload,
} from '../api/events.api';
import type { EventCategory, EventItem } from '../types';

interface EventFormState {
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  dateTime: string;
  ticketPrice: string;
  seatsAvailable: string;
}

const emptyForm: EventFormState = {
  code: '',
  name: '',
  venue: '',
  category: 'concert',
  dateTime: '',
  ticketPrice: '',
  seatsAvailable: '',
};

export function AdminEventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EventFormState>(emptyForm);
  const [formError, setFormError] = useState('');

  const [seatsEvent, setSeatsEvent] = useState<EventItem | null>(null);
  const [seatsToAdd, setSeatsToAdd] = useState('');

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const data = await getEventsApi();
      setEvents(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (evt: EventItem) => {
    setEditingId(evt._id);
    setForm({
      code: evt.code,
      name: evt.name,
      venue: evt.venue,
      category: evt.category,
      dateTime: evt.dateTime.slice(0, 16),
      ticketPrice: String(evt.ticketPrice),
      seatsAvailable: String(evt.seatsAvailable),
    });
    setFormError('');
    setShowForm(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    const price = Number(form.ticketPrice);
    const seats = Number(form.seatsAvailable);

    if (form.ticketPrice.trim() === '' || Number.isNaN(price) || price < 0) {
      setFormError('Ticket price must be a valid number (0 or greater).');
      return;
    }
    if (
      form.seatsAvailable.trim() === '' ||
      Number.isNaN(seats) ||
      !Number.isInteger(seats) ||
      seats < 0
    ) {
      setFormError('Seats available must be a whole number (0 or greater).');
      return;
    }

    try {
      const payload: EventPayload = {
        code: form.code.trim(),
        name: form.name.trim(),
        venue: form.venue.trim(),
        category: form.category,
        dateTime: new Date(form.dateTime).toISOString(),
        ticketPrice: price,
        seatsAvailable: seats,
      };
      if (editingId) {
        await updateEventApi(editingId, payload);
      } else {
        await createEventApi(payload);
      }
      setShowForm(false);
      fetchEvents();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error
          ?.message || 'Failed to save event.';
      setFormError(msg);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this event?')) return;
    await deleteEventApi(id);
    fetchEvents();
  };

  const handleAddSeats = async (e: FormEvent) => {
    e.preventDefault();
    if (!seatsEvent) return;
    const count = Math.floor(Number(seatsToAdd));
    if (!Number.isInteger(count) || count < 1) return;
    await addSeatsApi(seatsEvent._id, count);
    setSeatsEvent(null);
    fetchEvents();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Manage Events</h1>
        <button
          onClick={openCreate}
          className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Event
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading events...</div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto shadow-sm">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Venue</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Seats</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.map((evt) => (
                <tr key={evt._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs">{evt.code}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{evt.name}</td>
                  <td className="px-4 py-3 text-slate-600">{evt.venue}</td>
                  <td className="px-4 py-3 capitalize">{evt.category}</td>
                  <td className="px-4 py-3">₹{evt.ticketPrice}</td>
                  <td className="px-4 py-3">{evt.seatsAvailable}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      onClick={() => {
                        setSeatsEvent(evt);
                        setSeatsToAdd(String(evt.seatsAvailable));
                      }}
                      title="Add Seats"
                      className="inline-flex items-center p-1.5 text-emerald-600 hover:bg-emerald-50 rounded cursor-pointer"
                    >
                      <Armchair className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => openEdit(evt)}
                      title="Edit"
                      className="inline-flex items-center p-1.5 text-indigo-600 hover:bg-indigo-50 rounded cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(evt._id)}
                      title="Delete"
                      className="inline-flex items-center p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl"
          >
            <h2 className="text-xl font-bold text-slate-900">
              {editingId ? 'Edit Event' : 'Create New Event'}
            </h2>
            {formError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                {formError}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Event Code
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ROCK-01"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as EventCategory })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="concert">Concert</option>
                  <option value="conference">Conference</option>
                  <option value="sports">Sports</option>
                  <option value="theatre">Theatre</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Event Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Rock Night Live"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Venue</label>
              <input
                type="text"
                required
                placeholder="e.g. Main Arena, Mumbai"
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Date &amp; Time
              </label>
              <input
                type="datetime-local"
                required
                value={form.dateTime}
                onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Ticket Price (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  required
                  placeholder="e.g. 1500"
                  value={form.ticketPrice}
                  onChange={(e) => setForm({ ...form, ticketPrice: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Seats Available
                </label>
                <input
                  type="number"
                  min={0}
                  step={1}
                  required
                  placeholder="e.g. 100"
                  value={form.seatsAvailable}
                  onChange={(e) => setForm({ ...form, seatsAvailable: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg cursor-pointer"
              >
                {editingId ? 'Save Changes' : 'Create Event'}
              </button>
            </div>
          </form>
        </div>
      )}

      {seatsEvent && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleAddSeats}
            className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl"
          >
            <h2 className="text-lg font-bold text-slate-900">Add Seats — {seatsEvent.name}</h2>
            <p className="text-xs text-slate-500">
              Current seats available: <strong>{seatsEvent.seatsAvailable}</strong>
            </p>
            <input
              type="number"
              min={1}
              step={1}
              required
              placeholder="Enter seats to add"
              value={seatsToAdd}
              onChange={(e) => setSeatsToAdd(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSeatsEvent(null)}
                className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm bg-emerald-600 text-white rounded-lg cursor-pointer"
              >
                Add Seats
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
