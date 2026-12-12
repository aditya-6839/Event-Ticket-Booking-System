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

const emptyForm: EventPayload = {
  code: '',
  name: '',
  venue: '',
  category: 'concert',
  dateTime: '',
  ticketPrice: 0,
  seatsAvailable: 0,
};

export function AdminEventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EventPayload>(emptyForm);
  const [formError, setFormError] = useState('');

  const [seatsEvent, setSeatsEvent] = useState<EventItem | null>(null);
  const [seatsToAdd, setSeatsToAdd] = useState(10);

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
      ticketPrice: evt.ticketPrice,
      seatsAvailable: evt.seatsAvailable,
    });
    setFormError('');
    setShowForm(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    try {
      const payload = { ...form, dateTime: new Date(form.dateTime).toISOString() };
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
    await addSeatsApi(seatsEvent._id, seatsToAdd);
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
                        setSeatsToAdd(10);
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
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3 shadow-xl"
          >
            <h2 className="text-lg font-bold text-slate-900">
              {editingId ? 'Edit Event' : 'Create Event'}
            </h2>
            {formError && (
              <div className="p-2.5 rounded bg-red-50 text-red-700 text-xs">{formError}</div>
            )}
            <input
              type="text"
              required
              placeholder="Event Code (e.g. ROCK-01)"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <input
              type="text"
              required
              placeholder="Event Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <input
              type="text"
              required
              placeholder="Venue"
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as EventCategory })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            >
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
            </select>
            <input
              type="datetime-local"
              required
              value={form.dateTime}
              onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <div className="flex gap-2">
              <input
                type="number"
                min={0}
                required
                placeholder="Price"
                value={form.ticketPrice}
                onChange={(e) => setForm({ ...form, ticketPrice: Number(e.target.value) })}
                className="w-1/2 px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                type="number"
                min={0}
                required
                placeholder="Seats"
                value={form.seatsAvailable}
                onChange={(e) => setForm({ ...form, seatsAvailable: Number(e.target.value) })}
                className="w-1/2 px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg cursor-pointer"
              >
                Save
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
            <input
              type="number"
              min={1}
              required
              value={seatsToAdd}
              onChange={(e) => setSeatsToAdd(Number(e.target.value))}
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
