import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import AdminPanel from './AdminPanel';
import { api } from './api';
import AuthModal from './components/AuthModal';
import BookingsView from './components/BookingsView';
import DiscoverySection from './components/DiscoverySection';
import EventDetailModal from './components/EventDetailModal';
import Footer from './components/Footer';
import HeroSection from './components/HeroSection';
import Navbar from './components/Navbar';
import { Booking, EventFilters, EventItem, SortOption, User, View } from './types';
import { EVENT_CATEGORIES } from './utils/format';
import './index.css';

const initialFilters: EventFilters = {
  name: '',
  venue: '',
  category: '',
  maxPrice: '',
  from: '',
  to: '',
};

const normalizedPrice = (value: number) => value > 0 && value < 10_000 ? value * 100 : value;

function readStoredUser(): User | null {
  if (typeof window === 'undefined') return null;
  try {
    return JSON.parse(window.localStorage?.getItem('user') ?? 'null') as User | null;
  } catch {
    return null;
  }
}

export default function App() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [view, setView] = useState<View>('discover');
  const [filters, setFilters] = useState<EventFilters>(initialFilters);
  const [sortBy, setSortBy] = useState<SortOption>('soonest');
  const [loading, setLoading] = useState(true);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [exploredCategories, setExploredCategories] = useState<string[]>(() => {
    try {
      return JSON.parse(window.localStorage?.getItem('cue-explored-categories') ?? '[]') as string[];
    } catch {
      return [];
    }
  });

  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [registerMode, setRegisterMode] = useState(false);

  const [token, setToken] = useState<string | null>(() =>
    typeof window !== 'undefined' ? window.localStorage?.getItem('token') : null,
  );
  const [user, setUser] = useState<User | null>(readStoredUser);
  const loggedIn = Boolean(token && user);
  const activeCity = filters.venue === 'Delhi' ? 'Delhi NCR' : filters.venue;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadEvents = useCallback(async (activeFilters: EventFilters = filters) => {
    setLoading(true);
    setLoadError(null);
    try {
      const params = new URLSearchParams();
      if (activeFilters.name.trim()) params.set('name', activeFilters.name.trim());
      if (activeFilters.venue.trim()) params.set('venue', activeFilters.venue.trim());
      if (activeFilters.category) params.set('category', activeFilters.category);
      if (activeFilters.maxPrice !== '') params.set('maxPrice', activeFilters.maxPrice);
      if (activeFilters.from) params.set('from', new Date(`${activeFilters.from}T00:00:00`).toISOString());
      if (activeFilters.to) params.set('to', new Date(`${activeFilters.to}T23:59:59`).toISOString());
      const data = await api<EventItem[]>(params.size ? `/events/search?${params.toString()}` : '/events');
      setEvents(Array.from(new Map(data.map((event) => [event.id || event.eventCode, event])).values()));
    } catch (err) {
      setLoadError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadEvents(filters);
  }, [filters.category, filters.maxPrice, filters.venue, filters.from, filters.to]);

  const loadBookings = useCallback(async () => {
    setBookingsLoading(true);
    try {
      const data = await api<Booking[]>('/bookings/me');
      setBookings(data);
    } catch (err) {
      showToast((err as Error).message);
    } finally {
      setBookingsLoading(false);
    }
  }, [showToast]);

  const handleNavigate = (nextView: View) => {
    setView(nextView);
    if (nextView === 'bookings' && loggedIn) {
      loadBookings();
    }
  };

  const handleExplore = () => {
    setView('discover');
    setTimeout(() => {
      document.getElementById('explore')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const markCategoryExplored = (category: string) => {
    if (!(EVENT_CATEGORIES as readonly string[]).includes(category) || exploredCategories.includes(category)) return;
    const next = [...exploredCategories, category];
    setExploredCategories(next);
    window.localStorage?.setItem('cue-explored-categories', JSON.stringify(next));
    if (next.length === 3) showToast('Explorer badge unlocked — your week is taking shape.');
  };

  const openEvent = (event: EventItem) => {
    markCategoryExplored(event.category);
    setSelectedEvent(event);
  };

  const handleAuthenticated = (result: { token: string; user: User }) => {
    window.localStorage.setItem('token', result.token);
    window.localStorage.setItem('user', JSON.stringify(result.user));
    setToken(result.token);
    setUser(result.user);
    setAuthOpen(false);
    showToast(`Welcome, ${result.user.name}.`);
  };

  const handleSignOut = () => {
    window.localStorage.removeItem('token');
    window.localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setBookings([]);
    if (view !== 'discover') setView('discover');
    showToast('You have signed out.');
  };

  const handleCancelBooking = async (booking: Booking) => {
    try {
      await api(`/bookings/${booking.id}/cancel`, { method: 'POST' });
      showToast('Booking cancelled and seats released.');
      await Promise.all([loadBookings(), loadEvents(filters)]);
    } catch (err) {
      showToast((err as Error).message);
    }
  };

  const sortedEvents = useMemo(() => {
    const copy = [...events];
    switch (sortBy) {
      case 'price-asc':
        return copy.sort((a, b) => normalizedPrice(a.ticketPrice) - normalizedPrice(b.ticketPrice));
      case 'price-desc':
        return copy.sort((a, b) => normalizedPrice(b.ticketPrice) - normalizedPrice(a.ticketPrice));
      case 'seats-desc':
        return copy.sort((a, b) => b.seatsAvailable - a.seatsAvailable);
      case 'soonest':
      default:
        return copy.sort(
          (a, b) => new Date(a.eventDatetime).getTime() - new Date(b.eventDatetime).getTime(),
        );
    }
  }, [events, sortBy]);

  const featuredEvent = sortedEvents[0];
  const heroEvents = useMemo(() => sortedEvents.slice(0, 4), [sortedEvents]);

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f2eb] text-[#182620]">
      <Navbar
        view={view}
        user={user}
        onNavigate={handleNavigate}
        onExplore={handleExplore}
        onOpenAuth={(reg) => {
          setRegisterMode(reg);
          setAuthOpen(true);
        }}
        onSignOut={handleSignOut}
        city={activeCity}
        onCityChange={(city) => setFilters((prev) => ({ ...prev, venue: city === 'Delhi NCR' ? 'Delhi' : city }))}
      />

      {toast && (
        <div
          role="status"
          className="fixed left-1/2 top-20 z-50 flex -translate-x-1/2 items-center gap-4 rounded-xl bg-[#182522] px-4 py-3 text-sm font-medium text-white shadow-xl"
        >
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="text-[#9bd1c4] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <main className="flex-1">
        {view === 'discover' && (
          <>
            <HeroSection
              featured={featuredEvent}
              featuredEvents={heroEvents}
              totalEvents={events.length}
              searchQuery={filters.name}
              venueQuery={filters.venue}
              fromDate={filters.from}
              toDate={filters.to}
              loading={loading}
              error={loadError}
              onSearchChange={(name) => setFilters((prev) => ({ ...prev, name }))}
              onVenueChange={(venue) => setFilters((prev) => ({ ...prev, venue }))}
              onFromDateChange={(from) => setFilters((prev) => ({ ...prev, from }))}
              onToDateChange={(to) => setFilters((prev) => ({ ...prev, to }))}
              onSearchSubmit={() => loadEvents(filters)}
              onOpenEvent={openEvent}
              onRetry={() => loadEvents(filters)}
            />

            <DiscoverySection
              events={sortedEvents}
              featuredEventId={featuredEvent?.id}
              secondaryFeaturedIds={heroEvents.slice(1).map((event) => event.id)}
              filters={filters}
              sortBy={sortBy}
              loading={loading}
              error={loadError}
              onFiltersChange={setFilters}
              onSortChange={setSortBy}
              onResetFilters={() => {
                setFilters(initialFilters);
                loadEvents(initialFilters);
              }}
              onOpenEvent={openEvent}
              onRetry={() => loadEvents(filters)}
              onCreateEvent={() => { if (user?.role === 'ADMIN') setView('admin'); else { setRegisterMode(true); setAuthOpen(true); } }}
              isAdmin={user?.role === 'ADMIN'}
              onSaveEvent={(event, saved) => showToast(saved ? `${event.name} saved to your wishlist.` : `${event.name} removed from your wishlist.`)}
              onShareEvent={(event) => { void navigator.clipboard?.writeText(window.location.href); showToast(`${event.name} link copied.`); }}
            />
          </>
        )}

        {view === 'bookings' && (
          <BookingsView
            bookings={bookings}
            loading={bookingsLoading}
            onCancelBooking={handleCancelBooking}
            onBackToDiscover={() => setView('discover')}
          />
        )}

        {view === 'admin' && user?.role === 'ADMIN' && (
          <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#e4e6dc] pb-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1b7469]">
                  Admin Studio
                </p>
                <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#182522]">
                  Manage Events
                </h1>
              </div>
              <button
                type="button"
                onClick={() => setView('discover')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#d6d9cf] bg-white px-3.5 py-2 text-xs font-semibold text-[#182522] hover:bg-[#f0f1eb]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                View public page
              </button>
            </div>
            <AdminPanel
              events={events}
              onChanged={() => loadEvents(filters)}
              onMessage={showToast}
            />
          </section>
        )}
      </main>

      <Footer
        onNavigate={handleNavigate}
        onSelectCategory={(category) => setFilters((prev) => ({ ...prev, category }))}
        onSelectCity={(city) => setFilters((prev) => ({ ...prev, venue: city }))}
        isAdmin={user?.role === 'ADMIN'}
      />

      <AuthModal
        open={authOpen}
        initialRegisterMode={registerMode}
        onClose={() => setAuthOpen(false)}
        onAuthenticated={handleAuthenticated}
      />

      <EventDetailModal
        event={selectedEvent}
        loggedIn={loggedIn}
        onClose={() => setSelectedEvent(null)}
        onRequireAuth={() => {
          setSelectedEvent(null);
          setRegisterMode(false);
          setAuthOpen(true);
        }}
        onBooked={() => {
          loadEvents(filters);
          if (loggedIn) loadBookings();
        }}
        onViewBookings={() => handleNavigate('bookings')}
      />
    </div>
  );
}
