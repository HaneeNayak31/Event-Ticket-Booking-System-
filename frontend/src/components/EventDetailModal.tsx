import { useEffect, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  Minus,
  Plus,
  Ticket,
  X,
} from 'lucide-react';
import { api } from '../api';
import { Booking, EventItem } from '../types';
import {
  formatEventTime,
  formatFullDateTime,
  formatMoney,
  isPastEvent,
} from '../utils/format';
import EventImage from './EventImage';

type Props = {
  event: EventItem | null;
  loggedIn: boolean;
  onClose: () => void;
  onRequireAuth: () => void;
  onBooked: () => void;
  onViewBookings: () => void;
};

export default function EventDetailModal({
  event,
  loggedIn,
  onClose,
  onRequireAuth,
  onBooked,
  onViewBookings,
}: Props) {
  const [quantity, setQuantity] = useState(1);
  const [idempotencyKey, setIdempotencyKey] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    setQuantity(1);
    setIdempotencyKey(null);
    setError(null);
    setConfirmedBooking(null);
  }, [event?.id]);

  if (!event) return null;

  const soldOut = event.seatsAvailable === 0;
  const pastEvent = isPastEvent(event.eventDatetime);
  const total = event.ticketPrice * quantity;

  const handleBook = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const requestKey = idempotencyKey ?? `web-${event.id}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      setIdempotencyKey(requestKey);
      const booking = await api<Booking>(`/events/${event.id}/book`, {
        method: 'POST',
        body: JSON.stringify({ tickets: quantity }),
        headers: { 'Idempotency-Key': requestKey },
      });
      setConfirmedBooking(booking);
      onBooked();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141f1c]/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-modal-title"
      onMouseDown={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#e4e6dc] bg-[#f8f8f4] shadow-2xl"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close event details"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#182522] shadow-md transition hover:bg-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative aspect-[21/10] w-full overflow-hidden bg-[#182522]">
          <EventImage event={event} priority className="h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f1b18]/65 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-6 flex items-center gap-2">
            <span className="rounded-md bg-white/95 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#182522]">
              {event.category}
            </span>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          {confirmedBooking ? (
            <div className="rounded-xl border border-[#cce4da] bg-[#eef7f3] p-6">
              <div className="flex items-start gap-3.5">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#1b7469]" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1b7469]">
                    Booking confirmed
                  </p>
                  <h2 id="event-modal-title" className="mt-1 text-2xl font-bold text-[#182522]">
                    You’re going to {event.name}
                  </h2>
                  <p className="mt-2 text-sm text-[#43534e]">
                    {confirmedBooking.tickets}{' '}
                    {confirmedBooking.tickets === 1 ? 'ticket' : 'tickets'} reserved for{' '}
                    <strong>{formatFullDateTime(event.eventDatetime)}</strong> at{' '}
                    <strong>{formatEventTime(event.eventDatetime)}</strong>.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-3 rounded-lg border border-[#d6e9e1] bg-white p-4 text-sm sm:grid-cols-3">
                <div>
                  <p className="text-xs text-[#828e8a]">Venue</p>
                  <p className="font-medium text-[#182522]">{event.venue}</p>
                </div>
                <div>
                  <p className="text-xs text-[#828e8a]">Total paid</p>
                  <p className="font-semibold text-[#182522]">
                    {formatMoney(confirmedBooking.totalPrice)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#828e8a]">Booking reference</p>
                  <p className="font-mono text-xs font-medium text-[#182522]">
                    {confirmedBooking.bookingRef}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-[#d6d9cf] bg-white px-4 py-2.5 text-sm font-semibold text-[#182522] hover:bg-[#f0f1eb]"
                >
                  Continue browsing
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onViewBookings();
                  }}
                  className="rounded-lg bg-[#182522] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1b7469]"
                >
                  View my bookings
                </button>
              </div>
            </div>
          ) : (
            <>
              <h2
                id="event-modal-title"
                className="text-2xl font-bold tracking-tight text-[#182522] sm:text-3xl"
              >
                {event.name}
              </h2>

              <div className="mt-4 grid gap-3 rounded-xl border border-[#e4e6dc] bg-white p-4 text-sm sm:grid-cols-3">
                <div className="flex items-start gap-2.5">
                  <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-[#1b7469]" />
                  <div>
                    <p className="text-xs text-[#828e8a]">Date</p>
                    <p className="font-medium text-[#182522]">
                      {formatFullDateTime(event.eventDatetime)}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#1b7469]" />
                  <div>
                    <p className="text-xs text-[#828e8a]">Time</p>
                    <p className="font-medium text-[#182522]">
                      {formatEventTime(event.eventDatetime)}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1b7469]" />
                  <div>
                    <p className="text-xs text-[#828e8a]">Venue</p>
                    <p className="font-medium text-[#182522]">{event.venue}</p>
                  </div>
                </div>
              </div>

              <p className="mt-3 font-ticket text-[11px] uppercase tracking-[0.12em] text-[#828e8a]">
                Event code · {event.eventCode}
              </p>

              <div className="mt-5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#828e8a]">
                  About this event
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#43534e]">
                  {event.description || 'Details will be shared with ticket holders prior to the event.'}
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-5 rounded-lg border border-[#e7cfc6] bg-[#fdf5f1] px-4 py-3 text-sm text-[#993e22]"
                >
                  {error}
                </div>
              )}

              <div className="mt-6 rounded-xl border border-[#e4e6dc] bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-[#828e8a]">Ticket price</p>
                    <p className="mt-0.5 text-2xl font-bold text-[#182522]">
                      {formatMoney(event.ticketPrice)}
                      {event.ticketPrice > 0 && (
                        <span className="ml-1.5 text-xs font-normal text-[#828e8a]">per seat</span>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-medium">
                    <Ticket className="h-4 w-4 text-[#1b7469]" />
                    {pastEvent ? (
                      <span className="font-semibold text-[#4e5866]">Event started</span>
                    ) : soldOut ? (
                      <span className="text-[#b44d2d] font-semibold">Sold out</span>
                    ) : (
                      <span className="text-[#5c6965]">
                        <strong className="text-[#182522]">{event.seatsAvailable}</strong> seats
                        remaining
                      </span>
                    )}
                  </div>
                </div>

                {!soldOut && !pastEvent && (
                  <div className="mt-5 flex flex-col justify-between gap-4 border-t border-[#eff1ea] pt-5 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5c6965]">
                        Quantity
                      </span>
                      <div className="inline-flex items-center rounded-lg border border-[#d6d9cf] bg-[#f8f8f4]">
                        <button
                          type="button"
                          aria-label="Decrease tickets"
                          disabled={quantity <= 1 || submitting}
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          className="p-2 text-[#182522] hover:bg-[#e8eae2] disabled:opacity-40"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <input
                          type="number"
                          aria-label="Ticket quantity"
                          min={1}
                          max={event.seatsAvailable}
                          value={quantity}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            if (Number.isFinite(val)) {
                              setQuantity(Math.max(1, Math.min(event.seatsAvailable, val)));
                            }
                          }}
                          className="w-12 bg-transparent text-center text-sm font-semibold text-[#182522] focus:outline-none"
                        />
                        <button
                          type="button"
                          aria-label="Increase tickets"
                          disabled={quantity >= event.seatsAvailable || submitting}
                          onClick={() =>
                            setQuantity((q) => Math.min(event.seatsAvailable, q + 1))
                          }
                          className="p-2 text-[#182522] hover:bg-[#e8eae2] disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="text-left sm:text-right">
                        <p className="text-[11px] uppercase tracking-wider text-[#828e8a]">
                          Booking total
                        </p>
                        <p className="text-lg font-bold text-[#182522]">{formatMoney(total)}</p>
                        <p className="mt-1 text-[11px] text-[#828e8a]">{quantity} × {formatMoney(event.ticketPrice)} · no hidden fees</p>
                      </div>

                      {loggedIn ? (
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={handleBook}
                          className="rounded-lg bg-[#182522] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1b7469] disabled:opacity-60"
                        >
                          {submitting ? 'Confirming…' : 'Confirm booking'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={onRequireAuth}
                          className="rounded-lg bg-[#182522] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1b7469]"
                        >
                          Sign in to book
                        </button>
                      )}
                    </div>
                  </div>
                )}
                {pastEvent && (
                  <p className="mt-5 rounded-lg border border-[#d5dce4] bg-[#eef1f4] px-4 py-3 text-sm font-medium text-[#4e5866]">
                    This event has already started and is no longer available for booking.
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
