import { FormEvent, useMemo, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Edit3,
  MapPin,
  Plus,
  Search,
  Ticket,
  Trash2,
} from 'lucide-react';
import { api } from './api';
import { EventItem } from './types';
import {
  EVENT_CATEGORIES,
  formatEventDate,
  formatEventTime,
  formatMoney,
} from './utils/format';
import ConfirmDialog from './components/ConfirmDialog';

type Props = {
  events: EventItem[];
  onChanged: () => void;
  onMessage: (message: string) => void;
};

type EventFormState = {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  description: string;
  imageUrl: string;
  eventDatetime: string;
  ticketPrice: number;
  seatsAvailable: number;
};

const initialForm: EventFormState = {
  eventCode: '',
  name: '',
  venue: '',
  category: 'Music',
  description: '',
  imageUrl: '',
  eventDatetime: '',
  ticketPrice: 1500,
  seatsAvailable: 50,
};

function toLocalDatetimeInput(iso: string): string {
  const date = new Date(iso);
  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

export default function AdminPanel({ events, onChanged, onMessage }: Props) {
  const [form, setForm] = useState<EventFormState>(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [inventoryQuery, setInventoryQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [addingSeatsId, setAddingSeatsId] = useState<string | null>(null);

  const totalSeats = useMemo(
    () => events.reduce((sum, ev) => sum + ev.seatsAvailable, 0),
    [events],
  );
  const lowOrSoldOutCount = useMemo(
    () => events.filter((ev) => ev.seatsAvailable <= 15).length,
    [events],
  );

  const filteredInventory = useMemo(() => {
    const q = inventoryQuery.trim().toLowerCase();
    if (!q) return events;
    return events.filter(
      (ev) =>
        ev.name.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q) ||
        ev.eventCode.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q),
    );
  }, [events, inventoryQuery]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);
    setSaving(true);

    try {
      const body = {
        ticketPrice: Math.round(form.ticketPrice * 100),
        name: form.name.trim(),
        venue: form.venue.trim(),
        category: form.category,
        description: form.description.trim(),
        imageUrl: form.imageUrl.trim(),
        eventDatetime: new Date(form.eventDatetime).toISOString(),
        seatsAvailable: form.seatsAvailable,
      };

      await api(editingId ? `/events/${editingId}` : '/events', {
        method: editingId ? 'PUT' : 'POST',
        body: JSON.stringify(body),
      });

      const msg = editingId ? 'Event updated successfully.' : 'Event created successfully.';
      setFormSuccess(msg);
      onMessage(msg);
      setForm(initialForm);
      setEditingId(null);
      onChanged();
    } catch (err) {
      setFormError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (event: EventItem) => {
    setFormError(null);
    setFormSuccess(null);
    setEditingId(event.id);
    setForm({
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      description: event.description ?? '',
      imageUrl: event.imageUrl ?? '',
      eventDatetime: toLocalDatetimeInput(event.eventDatetime),
      ticketPrice: event.ticketPrice / 100,
      seatsAvailable: event.seatsAvailable,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api(`/events/${deleteTarget.id}`, { method: 'DELETE' });
      onMessage(`Deleted "${deleteTarget.name}".`);
      if (editingId === deleteTarget.id) {
        setEditingId(null);
        setForm(initialForm);
      }
      setDeleteTarget(null);
      onChanged();
    } catch (err) {
      onMessage((err as Error).message);
    } finally {
      setDeleting(false);
    }
  };

  const handleAddSeats = async (event: EventItem) => {
    setAddingSeatsId(event.id);
    try {
      await api(`/events/${event.id}/add-seats`, {
        method: 'POST',
        body: JSON.stringify({ seats: 10 }),
      });
      onMessage(`Added 10 seats to "${event.name}".`);
      onChanged();
    } catch (err) {
      onMessage((err as Error).message);
    } finally {
      setAddingSeatsId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Inventory summary metrics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#e4e6dc] bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#828e8a]">
            Upcoming events
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-[#182522]">{events.length}</p>
        </div>
        <div className="rounded-xl border border-[#e4e6dc] bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#828e8a]">
            Total seats available
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-[#1b7469]">
            {totalSeats.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-xl border border-[#e4e6dc] bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#828e8a]">
            Low stock / sold out
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-[#c96b40]">
            {lowOrSoldOutCount}
          </p>
        </div>
      </div>

      {/* Create / Edit event form */}
      <div className="rounded-2xl border border-[#e4e6dc] bg-white p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eff1ea] pb-4">
          <div>
            <h2 className="text-lg font-bold text-[#182522]">
              {editingId ? 'Edit event' : 'Create new event'}
            </h2>
            <p className="mt-0.5 text-xs text-[#5c6965]">
              {editingId
                ? 'Update event details, schedule, or ticket inventory.'
                : 'Publish a new upcoming event directly to the public marketplace.'}
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(initialForm);
                setFormError(null);
              }}
              className="rounded-lg border border-[#d6d9cf] bg-white px-3 py-1.5 text-xs font-semibold text-[#182522] hover:bg-[#f0f1eb]"
            >
              Cancel edit
            </button>
          )}
        </div>

        {formError && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-[#e7cfc6] bg-[#fdf5f1] px-4 py-3 text-xs font-medium text-[#993e22]"
          >
            {formError}
          </div>
        )}

        {formSuccess && (
          <div
            role="status"
            className="mt-4 flex items-center gap-2 rounded-lg border border-[#cce4da] bg-[#eef7f3] px-4 py-3 text-xs font-medium text-[#145a51]"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {formSuccess}
          </div>
        )}

        <form onSubmit={handleSave} className="mt-5 grid gap-4 md:grid-cols-3">
          <div>
            <label htmlFor="admin-code" className="block text-xs font-semibold text-[#182522]">
              Event code {editingId ? '' : '(generated automatically)'}
            </label>
            <input
              id="admin-code"
              type="text"
              readOnly
              value={form.eventCode}
              placeholder="Generated after publishing"
              className="mt-1.5 w-full rounded-lg border border-[#d6d9cf] bg-[#eef0ed] px-3 py-2 font-mono text-sm text-[#5c6965] focus:border-[#1b7469] focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-[#828e8a]">
              Codes are generated by the server and cannot be edited.
            </p>
          </div>

          <div>
            <label htmlFor="admin-name" className="block text-xs font-semibold text-[#182522]">
              Event title
            </label>
            <input
              id="admin-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Acoustic Rooftop Evening"
              className="mt-1.5 w-full rounded-lg border border-[#d6d9cf] bg-[#f8f8f4] px-3 py-2 text-sm text-[#182522] focus:border-[#1b7469] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-category" className="block text-xs font-semibold text-[#182522]">
              Category
            </label>
            <select
              id="admin-category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-[#d6d9cf] bg-[#f8f8f4] px-3 py-2 text-sm text-[#182522] focus:border-[#1b7469] focus:bg-white focus:outline-none"
            >
              {EVENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="admin-venue" className="block text-xs font-semibold text-[#182522]">
              Venue & city
            </label>
            <input
              id="admin-venue"
              type="text"
              required
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              placeholder="The Courtyard, Mumbai"
              className="mt-1.5 w-full rounded-lg border border-[#d6d9cf] bg-[#f8f8f4] px-3 py-2 text-sm text-[#182522] focus:border-[#1b7469] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-datetime" className="block text-xs font-semibold text-[#182522]">
              Date & time
            </label>
            <input
              id="admin-datetime"
              type="datetime-local"
              required
              value={form.eventDatetime}
              onChange={(e) => setForm({ ...form, eventDatetime: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-[#d6d9cf] bg-[#f8f8f4] px-3 py-2 text-sm text-[#182522] focus:border-[#1b7469] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="admin-image-url" className="block text-xs font-semibold text-[#182522]">
              Banner image URL
            </label>
            <input
              id="admin-image-url"
              type="url"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="https://images.unsplash.com/..."
              className="mt-1.5 w-full rounded-lg border border-[#d6d9cf] bg-[#f8f8f4] px-3 py-2 text-sm text-[#182522] focus:border-[#2b4eff] focus:bg-white focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-[#828e8a]">
              Use a public image URL. Leave blank to use cue&apos;s category fallback.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="admin-price" className="block text-xs font-semibold text-[#182522]">
                Price (₹)
              </label>
              <input
                id="admin-price"
                type="number"
                min={0}
                required
                value={form.ticketPrice}
                onChange={(e) => setForm({ ...form, ticketPrice: Number(e.target.value) })}
                className="mt-1.5 w-full rounded-lg border border-[#d6d9cf] bg-[#f8f8f4] px-3 py-2 text-sm text-[#182522] focus:border-[#1b7469] focus:bg-white focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-[#828e8a]">
                Stored as {formatMoney(form.ticketPrice * 100)}
              </p>
            </div>

            <div>
              <label htmlFor="admin-seats" className="block text-xs font-semibold text-[#182522]">
                Available seats
              </label>
              <input
                id="admin-seats"
                type="number"
                min={0}
                required
                value={form.seatsAvailable}
                onChange={(e) => setForm({ ...form, seatsAvailable: Number(e.target.value) })}
                className="mt-1.5 w-full rounded-lg border border-[#d6d9cf] bg-[#f8f8f4] px-3 py-2 text-sm text-[#182522] focus:border-[#1b7469] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="admin-desc" className="block text-xs font-semibold text-[#182522]">
              Description
            </label>
            <textarea
              id="admin-desc"
              rows={3}
              maxLength={1000}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the experience, lineup, or schedule..."
              className="mt-1.5 w-full rounded-lg border border-[#d6d9cf] bg-[#f8f8f4] px-3 py-2 text-sm text-[#182522] focus:border-[#1b7469] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-3 md:col-span-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#182522] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1b7469] disabled:opacity-60"
            >
              {saving ? 'Saving…' : editingId ? 'Save changes' : 'Publish event'}
            </button>
          </div>
        </form>
      </div>

      {/* Inventory list */}
      <div className="rounded-2xl border border-[#e4e6dc] bg-white p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#eff1ea] pb-4">
          <div>
            <h2 className="text-lg font-bold text-[#182522]">Event inventory</h2>
            <p className="mt-0.5 text-xs text-[#5c6965]">
              Manage seat allocations, update schedules, or remove events.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#828e8a]" />
            <input
              type="text"
              aria-label="Filter inventory"
              value={inventoryQuery}
              onChange={(e) => setInventoryQuery(e.target.value)}
              placeholder="Search inventory..."
              className="w-full rounded-lg border border-[#d6d9cf] bg-[#f8f8f4] py-2 pl-8 pr-3 text-xs text-[#182522] focus:border-[#1b7469] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 divide-y divide-[#eff1ea]">
          {filteredInventory.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#5c6965]">No events match your filter.</p>
          ) : (
            filteredInventory.map((event) => {
              const soldOut = event.seatsAvailable === 0;
              const low = !soldOut && event.seatsAvailable <= 15;
              return (
                <div
                  key={event.id}
                  className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#eff1ea] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#182522]">
                        {event.category}
                      </span>
                      <span className="font-mono text-[11px] text-[#828e8a]">
                        {event.eventCode}
                      </span>
                      {soldOut ? (
                        <span className="rounded bg-[#182522] px-2 py-0.5 text-[10px] font-semibold text-white">
                          Sold out
                        </span>
                      ) : low ? (
                        <span className="rounded bg-[#fdf1ec] px-2 py-0.5 text-[10px] font-semibold text-[#c96b40]">
                          Low stock
                        </span>
                      ) : null}
                    </div>

                    <h3 className="mt-1.5 text-base font-semibold text-[#182522]">{event.name}</h3>

                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5c6965]">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3.5 w-3.5 text-[#1b7469]" />
                        {formatEventDate(event.eventDatetime)} ·{' '}
                        {formatEventTime(event.eventDatetime)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#828e8a]" />
                        {event.venue}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#182522]">
                        <Ticket className="h-3.5 w-3.5 text-[#828e8a]" />
                        {event.seatsAvailable} seats · {formatMoney(event.ticketPrice)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={addingSeatsId === event.id}
                      onClick={() => handleAddSeats(event)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#d6d9cf] bg-white px-3 py-1.5 text-xs font-semibold text-[#1b7469] hover:bg-[#eef7f3] disabled:opacity-50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {addingSeatsId === event.id ? 'Adding…' : '10 seats'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEdit(event)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#d6d9cf] bg-white px-3 py-1.5 text-xs font-semibold text-[#182522] hover:bg-[#f0f1eb]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(event)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#e3c0b3] bg-white px-3 py-1.5 text-xs font-semibold text-[#b44d2d] hover:bg-[#fdf5f1]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this event?"
        description={
          deleteTarget
            ? `Permanently delete "${deleteTarget.name}" (${deleteTarget.eventCode})? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete event"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
