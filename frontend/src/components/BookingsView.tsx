import { useState } from 'react';
import { ArrowLeft, CalendarDays, Download, MapPin, Ticket } from 'lucide-react';
import { Booking } from '../types';
import {
  formatEventDate,
  formatEventTime,
  formatMoney,
  isPastEvent,
} from '../utils/format';
import ConfirmDialog from './ConfirmDialog';
import EventImage from './EventImage';

type Props = {
  bookings: Booking[];
  loading: boolean;
  onCancelBooking: (booking: Booking) => Promise<void>;
  onBackToDiscover: () => void;
};

export default function BookingsView({
  bookings,
  loading,
  onCancelBooking,
  onBackToDiscover,
}: Props) {
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const upcomingBookings = bookings.filter((b) => !isPastEvent(b.event.eventDatetime));
  const pastBookings = bookings.filter((b) => isPastEvent(b.event.eventDatetime));

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await onCancelBooking(cancelTarget);
      setCancelTarget(null);
    } finally {
      setCancelling(false);
    }
  };

  const downloadPass = (booking: Booking) => {
    const pass = [
      'cue EVENT PASS',
      `Reference: ${booking.bookingRef}`,
      `Event: ${booking.event.name}`,
      `Event code: ${booking.event.eventCode}`,
      `Venue: ${booking.event.venue}`,
      `Date: ${formatEventDate(booking.event.eventDatetime)} ${formatEventTime(booking.event.eventDatetime)}`,
      `Tickets: ${booking.tickets}`,
      `Total: ${formatMoney(booking.totalPrice)}`,
      `Status: ${booking.status}`,
      `Booked: ${new Date(booking.bookingDatetime).toLocaleString('en-IN')}`,
    ].join('\n');
    const url = URL.createObjectURL(new Blob([pass], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${booking.bookingRef}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const renderBookingRow = (booking: Booking, allowCancel: boolean) => {
    const confirmed = booking.status === 'CONFIRMED';
    return (
      <article
        key={booking.id}
        className="flex flex-col gap-4 rounded-xl border border-[#e4e6dc] bg-white p-4 sm:flex-row sm:items-center"
      >
        <div className="h-28 w-full shrink-0 overflow-hidden rounded-lg bg-[#eaede6] sm:h-24 sm:w-32">
          <EventImage event={booking.event} className="h-full w-full" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] ${
                confirmed
                  ? 'bg-[#e3f2ec] text-[#1b7469]'
                  : 'bg-[#f1efeb] text-[#7c7168]'
              }`}
            >
              {booking.status.toLowerCase()}
            </span>
            <span className="font-ticket text-xs text-[#828e8a]">
              Ref: {booking.bookingRef}
            </span>
          </div>

          <h3 className="mt-1.5 text-lg font-semibold text-[#182522]">{booking.event.name}</h3>

          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5c6965]">
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5 text-[#1b7469]" />
              {formatEventDate(booking.event.eventDatetime)} ·{' '}
              {formatEventTime(booking.event.eventDatetime)}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-[#828e8a]" />
              {booking.event.venue}
            </span>
          </div>

          <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#182522]">
            <Ticket className="h-3.5 w-3.5 text-[#828e8a]" />
            {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'} ·{' '}
            {formatMoney(booking.totalPrice)}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2 sm:self-center">
          {confirmed && (
            <button
              type="button"
              onClick={() => downloadPass(booking)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d6d9cf] bg-white px-3.5 py-2 text-xs font-semibold text-[#182522] transition hover:bg-[#f0f1eb]"
            >
              <Download className="h-3.5 w-3.5" />
              Download pass
            </button>
          )}
          {allowCancel && confirmed && (
            <button
              type="button"
              onClick={() => setCancelTarget(booking)}
              className="rounded-lg border border-[#e3c0b3] bg-white px-3.5 py-2 text-xs font-semibold text-[#b44d2d] transition hover:bg-[#fdf5f1]"
            >
              Cancel booking
            </button>
          )}
        </div>
      </article>
    );
  };

  return (
    <section className="mx-auto min-h-[65vh] max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e4e6dc] pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1b7469]">
            Your tickets
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#182522]">My Bookings</h1>
        </div>
        <button
          type="button"
          onClick={onBackToDiscover}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#d6d9cf] bg-white px-3.5 py-2 text-xs font-semibold text-[#182522] hover:bg-[#f0f1eb]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to discover
        </button>
      </div>

      {loading ? (
        <div className="mt-8 space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-[#e6e9e0]" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-[#cfd4c8] bg-white px-6 py-16 text-center">
          <Ticket className="mx-auto h-9 w-9 text-[#828e8a]" strokeWidth={1.5} />
          <h2 className="mt-4 text-xl font-semibold text-[#182522]">No bookings yet</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-[#5c6965]">
            When you reserve seats for an upcoming event, your tickets and booking references will
            appear here.
          </p>
          <button
            type="button"
            onClick={onBackToDiscover}
            className="mt-6 rounded-lg bg-[#182522] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1b7469]"
          >
            Explore upcoming events
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-[#5c6965]">
              Upcoming ({upcomingBookings.length})
            </h2>
            {upcomingBookings.length === 0 ? (
              <p className="mt-3 text-sm text-[#5c6965]">No upcoming bookings scheduled.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {upcomingBookings.map((booking) => renderBookingRow(booking, true))}
              </div>
            )}
          </div>

          {pastBookings.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-[#828e8a]">
                Past ({pastBookings.length})
              </h2>
              <div className="mt-4 space-y-3 opacity-85">
                {pastBookings.map((booking) => renderBookingRow(booking, false))}
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel this booking?"
        description={
          cancelTarget
            ? `This will cancel your ${cancelTarget.tickets} ${
                cancelTarget.tickets === 1 ? 'ticket' : 'tickets'
              } for ${cancelTarget.event.name} and immediately release the seats back to the event.`
            : ''
        }
        confirmLabel="Yes, cancel booking"
        destructive
        loading={cancelling}
        onConfirm={confirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </section>
  );
}
