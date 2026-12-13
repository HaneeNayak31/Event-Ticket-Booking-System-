import { useState } from 'react';
import { ArrowUpDown, CalendarClock, RefreshCw, X } from 'lucide-react';
import { EventFilters, EventItem, SortOption } from '../types';
import { EVENT_CATEGORIES, isWithinDays } from '../utils/format';
import EventCard from './EventCard';
import { BrowseByVibe, OrganizerCTA } from './MarketplaceSections';

type Props = {
  events: EventItem[];
  featuredEventId?: string;
  secondaryFeaturedIds?: string[];
  filters: EventFilters;
  sortBy: SortOption;
  loading: boolean;
  error: string | null;
  onFiltersChange: (next: EventFilters) => void;
  onSortChange: (next: SortOption) => void;
  onResetFilters: () => void;
  onOpenEvent: (event: EventItem) => void;
  onRetry: () => void;
  onCreateEvent: () => void;
  isAdmin: boolean;
  onSaveEvent?: (event: EventItem, saved: boolean) => void;
  onShareEvent?: (event: EventItem) => void;
};

const categoryTabs = ['All events', ...EVENT_CATEGORIES];

export default function DiscoverySection({
  events,
  featuredEventId,
  secondaryFeaturedIds = [],
  filters,
  sortBy,
  loading,
  error,
  onFiltersChange,
  onSortChange,
  onResetFilters,
  onOpenEvent,
  onRetry,
  onCreateEvent,
  isAdmin,
  onSaveEvent,
  onShareEvent,
}: Props) {
  const [visibleCount, setVisibleCount] = useState(6);
  const hasActiveFilters = Boolean(
    filters.name || filters.venue || filters.category || filters.maxPrice || filters.from || filters.to,
  );

  const heroEventIds = new Set([featuredEventId, ...secondaryFeaturedIds]);
  const upcomingThisWeek = !hasActiveFilters
    ? events
        .filter((event) => !heroEventIds.has(event.id) && isWithinDays(event.eventDatetime, 7))
        .slice(0, 3)
    : [];
  // When a filter is active, every matching event must remain browseable in the
  // result grid—even if it is also currently featured in the hero carousel.
  const featuredIds = hasActiveFilters
    ? new Set<string>()
    : new Set([
        ...heroEventIds,
        ...upcomingThisWeek.map((event) => event.id),
      ]);
  const calendarEvents = events.filter((event) => !featuredIds.has(event.id));
  return (
    <section id="explore" className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8 lg:pt-10">
      <div className="flex flex-col gap-4 border-b border-[#d5dce4] pb-5 pt-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2b4eff]">The cue calendar</p>
          <div className="mt-1 flex items-baseline gap-3"><h2 className="font-editorial text-2xl tracking-tight text-[#1a1128] sm:text-3xl">Upcoming experiences</h2>{!loading && !error && <span className="font-ticket text-xs text-[#4e5866]">{events.length} unique {events.length === 1 ? 'event' : 'events'}</span>}</div>
        </div>
      </div>

      {/* Single filter strip above listings. */}
      <div className="mt-5 flex flex-col gap-3 border-b border-[#d5dce4] pb-4 md:flex-row md:flex-wrap md:items-center">
        <div className="scrollbar-none flex w-full min-w-0 flex-none items-center gap-2 overflow-x-auto pb-1 md:flex-1">
          {categoryTabs.map((tab) => { const value = tab === 'All events' ? '' : tab; const selected = filters.category.toLowerCase() === value.toLowerCase(); return <button key={tab} type="button" onClick={() => onFiltersChange({ ...filters, category: value })} className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition ${selected ? 'bg-[#c6f432] text-[#1a1128]' : 'border border-[#d5dce4] bg-white text-[#4e5866] hover:border-[#2b4eff] hover:text-[#1a1128]'}`}>{tab}</button>; })}
        </div>
        <div className="flex w-full items-center gap-2 md:w-auto">
          <select aria-label="Filter by maximum price" value={filters.maxPrice} onChange={(e) => onFiltersChange({ ...filters, maxPrice: e.target.value })} className="min-w-0 flex-1 rounded-md border border-[#d5dce4] bg-white px-3 py-2 text-xs font-semibold text-[#1a1128] focus:border-[#2b4eff] focus:outline-none md:w-auto md:flex-none"><option value="">Any price</option><option value="0">Free events</option><option value="49900">Under ₹499</option><option value="99900">Under ₹999</option><option value="250000">Under ₹2,500</option></select>
          <div className="flex min-w-0 flex-1 items-center gap-2 md:w-auto md:flex-none"><ArrowUpDown className="h-3.5 w-3.5 shrink-0 text-[#2b4eff]" /><select aria-label="Sort events" value={sortBy} onChange={(e) => onSortChange(e.target.value as SortOption)} className="min-w-0 flex-1 rounded-md border border-[#d5dce4] bg-white px-3 py-2 text-xs font-semibold text-[#1a1128] focus:border-[#2b4eff] focus:outline-none md:w-auto md:flex-none"><option value="soonest">Soonest first</option><option value="price-asc">Price: Low to High</option><option value="price-desc">Price: High to Low</option><option value="seats-desc">Most seats available</option></select></div>
          {hasActiveFilters && <button type="button" onClick={onResetFilters} className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-2 text-xs font-semibold text-[#2b4eff] hover:bg-[#ebf0ff]"><X className="h-3.5 w-3.5" />Clear</button>}
        </div>
      </div>

      {/* Upcoming this week highlight (only when unfiltered & events exist within 7 days) */}
      {!loading && !error && upcomingThisWeek.length > 0 && (
        <div className="mt-10">
          <div className="mb-4 flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-[#c96b40]" />
            <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-[#182522]">
              Happening this week
            </h3>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {upcomingThisWeek.map((event) => (
              <EventCard
                key={`week-${event.id}`}
                event={event}
                variant="compact"
                onOpen={onOpenEvent}
                onSave={onSaveEvent}
                onShare={onShareEvent}
              />
            ))}
          </div>
        </div>
      )}

      {/* Main event grid */}
      <div className="mt-10">
        {upcomingThisWeek.length > 0 && calendarEvents.length > 0 && (
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.12em] text-[#5c6965]">
            All upcoming experiences
          </h3>
        )}

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-xl border border-[#e4e6dc] bg-white"
              >
                <div className="aspect-[16/10] animate-pulse bg-[#e6e9e0]" />
                <div className="space-y-3 p-5">
                  <div className="h-3 w-28 animate-pulse rounded bg-[#e6e9e0]" />
                  <div className="h-5 w-3/4 animate-pulse rounded bg-[#e6e9e0]" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-[#eff1ea]" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-[#e7cfc6] bg-[#fdf7f4] p-10 text-center">
            <h3 className="text-lg font-semibold text-[#182522]">Could not load events</h3>
            <p className="mt-1.5 text-sm text-[#5c6965]">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#182522] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1b7469]"
            >
              <RefreshCw className="h-4 w-4" />
              Try again
            </button>
          </div>
        ) : calendarEvents.length === 0 && upcomingThisWeek.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#cfd4c8] bg-white px-6 py-14 text-center">
            <h3 className="text-xl font-semibold text-[#182522]">No events match this view</h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#5c6965]">
              Try adjusting your search keywords, venue, or price filter to explore other upcoming
              experiences.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="mt-5 rounded-lg bg-[#182522] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1b7469]"
              >
                Reset all filters
              </button>
            )}
          </div>
        ) : calendarEvents.length > 0 ? (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {calendarEvents.slice(0, 6).map((event) => <EventCard key={event.id} event={event} onOpen={onOpenEvent} onSave={onSaveEvent} onShare={onShareEvent} />)}
            </div>
            <BrowseByVibe onSelect={(label) => onFiltersChange({ ...filters, category: label === 'Tech & Talks' ? 'Technology' : label.split(' ')[0] === 'Food' ? 'Food' : label.split(' ')[0] })} />
            {calendarEvents.length > 6 && <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{calendarEvents.slice(6, visibleCount).map((event) => <EventCard key={event.id} event={event} onOpen={onOpenEvent} onSave={onSaveEvent} onShare={onShareEvent} />)}</div>}
            {visibleCount < calendarEvents.length && <div className="mt-8 flex justify-center"><button type="button" onClick={() => setVisibleCount((count) => Math.min(count + 6, calendarEvents.length))} className="min-h-11 rounded-md border border-[#2b4eff] bg-white px-5 py-3 text-xs font-bold uppercase tracking-[0.08em] text-[#2b4eff] transition hover:bg-[#ebf0ff]">Load more events</button></div>}
            {isAdmin && <OrganizerCTA onCreate={onCreateEvent} />}
          </>
        ) : null}
      </div>
    </section>
  );
}
