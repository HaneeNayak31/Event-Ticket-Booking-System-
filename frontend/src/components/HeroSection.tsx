import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, MapPin, Pause, Play, RefreshCw, Search } from 'lucide-react';
import { EventItem } from '../types';
import { formatEventDate, formatEventTime, formatMoney } from '../utils/format';
import EventImage from './EventImage';

type Props = {
  featured: EventItem | undefined;
  featuredEvents?: EventItem[];
  totalEvents: number;
  searchQuery: string;
  venueQuery: string;
  fromDate: string;
  toDate: string;
  loading: boolean;
  error: string | null;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  onVenueChange: (value: string) => void;
  onFromDateChange: (value: string) => void;
  onToDateChange: (value: string) => void;
  onOpenEvent: (event: EventItem) => void;
  onRetry: () => void;
};

export default function HeroSection({
  featured: initialFeatured,
  featuredEvents = [],
  totalEvents,
  searchQuery,
  venueQuery,
  fromDate,
  toDate,
  loading,
  error,
  onSearchChange,
  onSearchSubmit,
  onVenueChange,
  onFromDateChange,
  onToDateChange,
  onOpenEvent,
  onRetry,
}: Props) {
  const slides = featuredEvents.length > 0 ? featuredEvents : initialFeatured ? [initialFeatured] : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const featured = slides[activeIndex] ?? slides[0] ?? initialFeatured;

  useEffect(() => {
    setActiveIndex(0);
  }, [featuredEvents.map((event) => event.id).join('|')]);

  useEffect(() => {
    if (paused || hovered || slides.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [hovered, paused, slides.length]);

  const moveSlide = (direction: number) => {
    if (slides.length < 2) return;
    setActiveIndex((current) => (current + direction + slides.length) % slides.length);
  };
  return (
    <section className="border-b border-[#e4e6dc] bg-[#f8f8f4]">
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-0 sm:px-6 lg:px-8 lg:pb-10">
        <h1 className="sr-only">Evenings &amp; gatherings worth showing up for</h1>

        {/* The first fold is the story: changing image, event, place, and action stay together. */}
        <div>
          {loading ? (
            <div className="aspect-[16/10] animate-pulse rounded-lg bg-[#e3e7dd] lg:aspect-[21/9]" aria-label="Loading featured event" />
          ) : error ? (
            <div className="flex flex-col items-start justify-center rounded-lg border border-[#e7cfc6] bg-[#fdf7f4] p-8 sm:p-10">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#b44d2d]">Connection issue</p>
              <h2 className="mt-2 text-2xl font-semibold text-[#182522]">Unable to load upcoming events</h2>
              <p className="mt-2 max-w-lg text-sm text-[#5c6965]">{error}</p>
              <button type="button" onClick={onRetry} className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#182522] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1b7469]">
                <RefreshCw className="h-4 w-4" />
                Retry connection
              </button>
            </div>
          ) : featured ? (
            <div className="relative">
              <div
                key={featured.id}
                onClick={() => onOpenEvent(featured)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenEvent(featured);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`Featured event: ${featured.name}`}
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
                className="hero-full-bleed group relative left-1/2 min-w-0 max-w-none -ml-[50vw] w-screen -translate-x-0 cursor-pointer overflow-hidden rounded-none bg-[#182522] aspect-[4/3] sm:aspect-[16/10] lg:aspect-[21/9]"
              >
                <EventImage event={featured} priority className="h-full w-full transition duration-700 group-hover:scale-[1.02]" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#182620]/95 via-[#182620]/35 to-transparent" />

                <div className="hero-inner-align absolute top-4 flex items-center gap-1.5 sm:top-7 sm:gap-2">
                  <span className="rounded bg-[#c6f432] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1a1128]">Featured next</span>
                  <span className="rounded bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#0e1a2b]">{featured.category}</span>
                </div>

                {slides.length > 1 && (
                  <div className="hero-inner-align absolute top-3 flex justify-end gap-1 sm:top-6 sm:gap-1.5">
                    <button type="button" aria-label="Previous featured event" onClick={(event) => { event.stopPropagation(); moveSlide(-1); }} className="rounded-full border border-white/25 bg-[#1a1128]/70 p-2 text-white backdrop-blur-sm transition hover:bg-[#2b4eff] hover:text-[#1a1128]"><ArrowLeft className="h-3.5 w-3.5" /></button>
                    <button type="button" aria-label={paused ? 'Play featured events' : 'Pause featured events'} onClick={(event) => { event.stopPropagation(); setPaused((current) => !current); }} className="rounded-full border border-white/25 bg-[#1a1128]/70 p-2 text-white backdrop-blur-sm transition hover:bg-[#2b4eff] hover:text-[#1a1128]">{paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}</button>
                    <button type="button" aria-label="Next featured event" onClick={(event) => { event.stopPropagation(); moveSlide(1); }} className="rounded-full border border-white/25 bg-[#1a1128]/70 p-2 text-white backdrop-blur-sm transition hover:bg-[#2b4eff] hover:text-[#1a1128]"><ArrowRight className="h-3.5 w-3.5" /></button>
                  </div>
                )}

                <div className="hero-inner-align absolute bottom-0 py-4 text-white sm:py-8 lg:py-10">
                  <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#a9e5db] sm:mb-3 sm:text-[11px] sm:tracking-[0.16em]">
                    <span>Worth showing up for</span>
                    <span className="h-1 w-1 rounded-full bg-[#ffae73]" />
                    <span>{totalEvents} live picks</span>
                  </div>
                  <div className="font-ticket flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-[#d4e7e0] sm:gap-x-4 sm:text-xs">
                    <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" />{formatEventDate(featured.eventDatetime)} · {formatEventTime(featured.eventDatetime)}</span>
                    <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{featured.venue}</span>
                  </div>

                  <div className="mt-2 flex flex-col justify-between gap-3 sm:mt-2.5 sm:gap-4 sm:flex-row sm:items-end">
                    <div>
                      <h2 className="font-editorial text-3xl leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">{featured.name}</h2>
                      <p className="font-ticket mt-2 text-sm text-white/80">{formatMoney(featured.ticketPrice)} · {featured.seatsAvailable} seats available</p>
                    </div>
                    <span className="inline-flex w-full max-w-full shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#c6f432] px-3.5 py-3 text-[11px] font-semibold uppercase tracking-[0.07em] text-[#1a1128] transition group-hover:bg-[#ffffff] sm:w-fit sm:px-4 sm:text-xs">View event <ArrowUpRight className="h-4 w-4" /></span>
                  </div>
                </div>

                {slides.length > 1 && <div className="absolute bottom-4 right-4 flex items-center gap-1.5 sm:bottom-7 sm:right-7">{slides.map((slide, index) => <button key={slide.id} type="button" aria-label={`Show featured event ${index + 1}: ${slide.name}`} onClick={(event) => { event.stopPropagation(); setActiveIndex(index); }} className={`h-1.5 rounded-full transition-all ${index === activeIndex ? 'w-8 bg-[#ffae73]' : 'w-1.5 bg-white/60 hover:bg-white'}`} />)}</div>}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-start justify-center rounded-lg border border-[#e4e6dc] bg-white p-8 sm:p-10">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1b7469]">No matching events</p>
              <h2 className="mt-2 font-editorial text-3xl text-[#182522]">Try broadening your search.</h2>
              <p className="mt-2 max-w-md text-sm text-[#5c6965]">No upcoming events matched your current filters. Reset filters to view the full calendar.</p>
              <button type="button" onClick={() => { onSearchChange(''); onVenueChange(''); onFromDateChange(''); onToDateChange(''); }} className="mt-5 rounded-md bg-[#182522] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-white hover:bg-[#1b7469]">Show all events</button>
            </div>
          )}
        </div>

        {/* One marketplace search capsule: place, date, intent, then search. */}
        <div className="relative z-20 -mt-4 rounded-lg border border-[#d5dce4] bg-white p-2 shadow-lg sm:-mt-8">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSearchSubmit();
            }}
            className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-[1.1fr_1fr_1fr_auto]"
          >
            <label className="flex min-h-11 items-center gap-2 border-b border-[#d5dce4] px-3 py-2.5 text-left lg:border-b-0 lg:border-r">
              <MapPin className="h-4 w-4 shrink-0 text-[#2b4eff]" />
              <span className="min-w-0"><span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4e5866]">Location</span><input aria-label="Location" value={venueQuery} onChange={(e) => onVenueChange(e.target.value)} placeholder="Mumbai" className="w-full bg-transparent text-sm font-semibold text-[#1a1128] outline-none placeholder:text-[#4e5866]" /></span>
            </label>
            <label className="flex min-h-11 items-start gap-2 border-b border-[#d5dce4] px-3 py-2.5 text-left lg:border-b-0 lg:border-r">
              <CalendarDays className="mt-5 h-4 w-4 shrink-0 text-[#2b4eff]" />
              <span className="min-w-0 flex-1"><span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4e5866]">Date range</span><span className="flex min-w-0 items-center gap-2 whitespace-nowrap"><span className="date-field"><span>From</span><input aria-label="Start date" type="date" value={fromDate} onClick={(event) => (event.currentTarget as HTMLInputElement & { showPicker?: () => void }).showPicker?.()} onChange={(e) => onFromDateChange(e.target.value)} className="date-input font-ticket" /></span><span className="shrink-0 text-xs text-[#4e5866]">—</span><span className="date-field"><span>To</span><input aria-label="End date" type="date" value={toDate} min={fromDate || undefined} onClick={(event) => (event.currentTarget as HTMLInputElement & { showPicker?: () => void }).showPicker?.()} onChange={(e) => onToDateChange(e.target.value)} className="date-input font-ticket" /></span></span></span>
            </label>
            <label className="flex min-h-11 items-center gap-2 border-b border-[#d5dce4] px-3 py-2.5 text-left lg:border-b-0 lg:border-r">
              <Search className="h-4 w-4 shrink-0 text-[#2b4eff]" />
              <span className="min-w-0"><span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4e5866]">Find your next plan</span><input aria-label="Search events" value={searchQuery} onChange={(e) => onSearchChange(e.target.value)} placeholder="Events, artists, venues" className="w-full bg-transparent text-sm font-semibold text-[#1a1128] outline-none placeholder:text-[#4e5866]" /></span>
            </label>
            <button type="submit" className="min-h-11 rounded-md bg-[#1a1128] px-6 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-white transition hover:bg-[#2b4eff]">Search</button>
          </form>
        </div>
      </div>
    </section>
  );
}
