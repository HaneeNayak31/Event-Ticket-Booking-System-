import { useState } from 'react';
import { ArrowRight, CalendarDays, Heart, MapPin, Share2, Ticket } from 'lucide-react';
import { EventItem } from '../types';
import { formatEventDate, formatEventTime, formatMoney, isPastEvent } from '../utils/format';
import EventImage from './EventImage';

type Props = {
  event: EventItem;
  onOpen: (event: EventItem) => void;
  onSave?: (event: EventItem, saved: boolean) => void;
  onShare?: (event: EventItem) => void;
  variant?: 'default' | 'compact';
};

export default function EventCard({ event, onOpen, onSave, onShare, variant = 'default' }: Props) {
  const [saved, setSaved] = useState(false);
  const soldOut = event.seatsAvailable === 0;
  const pastEvent = isPastEvent(event.eventDatetime);
  const lowSeats = !soldOut && event.seatsAvailable <= 15;
  const categoryTone = 'bg-[rgba(26,17,40,0.82)] text-white';

  return (
    <article
      onClick={() => onOpen(event)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(event);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Open ${event.name}`}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-lg border border-[#d5dce4] bg-white transition duration-300 hover:-translate-y-1 hover:border-[#2b4eff] hover:shadow-[0_0_0_2px_rgba(43,78,255,0.10)]"
    >
      <div className={`relative overflow-hidden bg-[#eaede6] ${variant === 'compact' ? 'aspect-[16/9]' : 'aspect-[16/10]'}`}>
        <EventImage
          event={event}
          className="h-full w-full transition duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <span className={`rounded-md px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] shadow-sm ${categoryTone}`}>
            {event.category}
          </span>
          <div className="flex items-center gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
            <button type="button" aria-label={saved ? `Remove ${event.name} from saved events` : `Save ${event.name}`} aria-pressed={saved} onClick={(click) => { click.stopPropagation(); setSaved((current) => { const next = !current; onSave?.(event, next); return next; }); }} className={`rounded-full bg-white/95 p-2.5 shadow-sm transition hover:bg-[#c6f432] ${saved ? 'text-[#2b4eff]' : 'text-[#1a1128]'}`}><Heart className="h-3.5 w-3.5" fill={saved ? 'currentColor' : 'none'} /></button>
            <button type="button" aria-label={`Share ${event.name}`} onClick={(click) => { click.stopPropagation(); onShare?.(event); }} className="rounded-full bg-white/95 p-2.5 text-[#1a1128] shadow-sm transition hover:bg-[#c6f432]"><Share2 className="h-3.5 w-3.5" /></button>
          </div>
          {pastEvent ? (
            <span className="rounded-md bg-[#eef1f4] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#4e5866]">
              Started
            </span>
          ) : soldOut ? (
            <span className="rounded-md bg-[#182522] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-white">
              Sold out
            </span>
          ) : lowSeats ? (
            <span className="rounded-md bg-[#ebf0ff] px-2.5 py-1 text-[11px] font-semibold text-[#2b4eff] shadow-sm">
              {event.seatsAvailable} seats left
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="font-ticket flex items-center justify-between gap-2 text-xs font-medium text-[#e84c2b]">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" />
            {formatEventDate(event.eventDatetime)}
          </span>
          <span className="text-[#5a635e]">{formatEventTime(event.eventDatetime)}</span>
        </div>

        <h3 className="mt-2.5 text-lg font-semibold leading-snug tracking-tight text-[#182522] group-hover:text-[#1b7469]">
          {event.name}
        </h3>

        <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-[#5c6965]">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#828e8a]" />
          <span className="truncate">{event.venue}</span>
        </p>

        <p className="mt-1 font-ticket text-[10px] uppercase tracking-[0.1em] text-[#828e8a]">
          {event.eventCode}
        </p>

        {variant === 'default' && event.description && (
          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#5c6965]">
            {event.description}
          </p>
        )}

        <div className="mt-auto flex flex-col gap-2 border-t border-[#eff1ea] pt-4 text-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="font-ticket text-base font-bold text-[#182620]">
              {formatMoney(event.ticketPrice)}
            </span>
            {!soldOut && (
              <span className="font-ticket ml-2 inline-flex items-center gap-1 text-[11px] text-[#5a635e]">
                <Ticket className="h-3 w-3" />
                {event.seatsAvailable} available
              </span>
            )}
          </div>

          <button type="button" disabled={pastEvent} onClick={(click) => { click.stopPropagation(); onOpen(event); }} className="inline-flex min-h-11 w-full items-center justify-center gap-1 rounded-md bg-[#1a1128] px-3 text-xs font-semibold text-white transition hover:bg-[#2b4eff] hover:text-white disabled:cursor-not-allowed disabled:bg-[#d5dce4] disabled:text-[#4e5866] sm:w-auto sm:bg-transparent sm:px-3 sm:text-[#1b7469] sm:hover:bg-[#2b4eff] sm:hover:text-white sm:disabled:bg-transparent">
            {pastEvent ? 'Started' : soldOut ? 'Sold out' : 'Book'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

      </div>
    </article>
  );
}
