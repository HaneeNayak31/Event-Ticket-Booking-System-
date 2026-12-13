import { useState } from 'react';
import { CalendarCheck2, ChevronDown, Compass, LogOut, MapPin, Menu, ShieldCheck, Ticket, X } from 'lucide-react';
import { User, View } from '../types';
import CueBrand from './CueBrand';

type Props = {
  view: View;
  user: User | null;
  onNavigate: (view: View) => void;
  onExplore: () => void;
  onOpenAuth: (registerMode: boolean) => void;
  onSignOut: () => void;
  city: string;
  onCityChange: (city: string) => void;
};

export default function Navbar({
  view,
  user,
  onNavigate,
  onExplore,
  onOpenAuth,
  onSignOut,
  city,
  onCityChange,
}: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);
  const cities = ['All Cities', 'Mumbai', 'Bengaluru', 'Delhi NCR', 'Ahmedabad', 'Pune', 'Hyderabad'];

  const handleNav = (action: () => void) => {
    setMobileOpen(false);
    action();
  };

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#182620] text-[#f4efe6] shadow-[0_8px_24px_rgba(24,38,32,0.16)]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <button
            type="button"
            onClick={() => handleNav(() => onNavigate('discover'))}
            className="group inline-flex items-center gap-2.5 text-left"
          >
            <CueBrand compact />
          </button>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            <button
              type="button"
              onClick={() => handleNav(() => onNavigate('discover'))}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                view === 'discover'
                  ? 'bg-white/12 text-[#c6f432]'
                  : 'text-[#c5cfcc] hover:bg-white/10 hover:text-white'
              }`}
            >
              <Compass className="h-4 w-4" />
              Discover
            </button>

            <button
              type="button"
              onClick={() => handleNav(onExplore)}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-[#c5cfcc] transition hover:bg-white/10 hover:text-white"
            >
              <CalendarCheck2 className="h-4 w-4" />
              Explore
            </button>

            {user && (
              <button
                type="button"
                onClick={() => handleNav(() => onNavigate('bookings'))}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  view === 'bookings'
                    ? 'bg-white/12 text-[#c6f432]'
                    : 'text-[#c5cfcc] hover:bg-white/10 hover:text-white'
                }`}
              >
                <Ticket className="h-4 w-4" />
                My Bookings
              </button>
            )}

            {user?.role === 'ADMIN' && (
              <button
                type="button"
                onClick={() => handleNav(() => onNavigate('admin'))}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  view === 'admin'
                    ? 'bg-white/12 text-[#c6f432]'
                    : 'text-[#c5cfcc] hover:bg-white/10 hover:text-white'
                }`}
              >
                <ShieldCheck className="h-4 w-4" />
                Admin
              </button>
            )}
          </nav>
        </div>

        <div className="hidden items-center gap-2.5 md:flex">
          <div className="relative mr-2 border-r border-white/15 pr-4">
            <button type="button" onClick={() => setCityOpen((open) => !open)} className="inline-flex min-h-11 items-center gap-1.5 text-xs font-medium text-[#c5cfcc] hover:text-white" aria-expanded={cityOpen}>
              <MapPin className="h-3.5 w-3.5 text-[#c6f432]" />{city || 'All Cities'}<ChevronDown className="h-3.5 w-3.5" />
            </button>
            {cityOpen && <div className="absolute right-0 top-12 z-40 w-44 rounded-md border border-[#d5dce4] bg-white p-1.5 text-[#1a1128] shadow-xl">{cities.map((option) => <button key={option} type="button" onClick={() => { onCityChange(option === 'All Cities' ? '' : option); setCityOpen(false); }} className="block min-h-10 w-full rounded px-3 text-left text-xs font-semibold hover:bg-[#ebf0ff]">{option}</button>)}</div>}
          </div>
          {user?.role === 'ADMIN' && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="rounded-lg px-3 py-2 text-xs font-semibold text-[#d6dfdc] transition hover:bg-white/10 hover:text-white"
            >
              List an event
            </button>
          )}
          {user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/10 px-2.5 py-1.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#b9e3d9] text-xs font-bold text-[#103a35]">
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
                <div className="leading-none">
                  <p className="text-xs font-semibold text-[#fffaf2]">{user.name}</p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-wider text-[#aebcb8]">
                    {user.role === 'ADMIN' ? 'Admin' : 'Member'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                title="Sign out"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-transparent px-3 py-2 text-xs font-semibold text-[#d6dfdc] transition hover:border-white/30 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth(false)}
                className="rounded-lg px-3.5 py-2 text-sm font-semibold text-[#f4efe6] transition hover:bg-white/10"
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth(true)}
              className="rounded-lg bg-[#e84c2b] px-4 py-2 text-sm font-bold text-[#182620] transition hover:bg-[#ff7558]"
              >
                Join cue
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="inline-flex items-center justify-center rounded-lg border border-white/15 bg-white/10 p-2 text-white md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#171717] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => handleNav(() => onNavigate('discover'))}
                className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium ${
                  view === 'discover' ? 'bg-white/10 text-[#c6f432]' : 'text-[#d4dedb]'
              }`}
            >
              <Compass className="h-4 w-4" />
              Discover
            </button>
            <button
              type="button"
              onClick={() => handleNav(onExplore)}
              className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-[#d4dedb]"
            >
              <CalendarCheck2 className="h-4 w-4" />
              Explore Categories
            </button>
            {user?.role === 'ADMIN' && <button type="button" onClick={() => handleNav(() => onNavigate('admin'))} className="flex min-h-11 items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-[#d4dedb] hover:bg-white/10 hover:text-white">List an event</button>}
            {user && (
              <button
                type="button"
                onClick={() => handleNav(() => onNavigate('bookings'))}
                className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium ${
                  view === 'bookings' ? 'bg-white/10 text-[#c6f432]' : 'text-[#d4dedb]'
                }`}
              >
                <Ticket className="h-4 w-4" />
                My Bookings
              </button>
            )}
            {user?.role === 'ADMIN' && (
              <button
                type="button"
                onClick={() => handleNav(() => onNavigate('admin'))}
                className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium ${
                  view === 'admin' ? 'bg-white/10 text-[#c6f432]' : 'text-[#d4dedb]'
                }`}
              >
                <ShieldCheck className="h-4 w-4" />
                Admin Dashboard
              </button>
            )}
          </div>

          <div className="mt-4 border-t border-white/10 pt-4">
            <button type="button" onClick={() => setCityOpen((open) => !open)} className="mb-3 inline-flex min-h-11 w-full items-center justify-between rounded-md border border-white/10 bg-white/5 px-3 text-sm font-semibold text-white"><span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4 text-[#c6f432]" />{city || 'All Cities'}</span><ChevronDown className="h-4 w-4" /></button>
            {cityOpen && <div className="mb-3 grid grid-cols-2 gap-1">{cities.map((option) => <button key={option} type="button" onClick={() => { onCityChange(option === 'All Cities' ? '' : option); setCityOpen(false); setMobileOpen(false); }} className="min-h-10 rounded bg-white/5 px-2 text-left text-xs text-[#d4dedb] hover:bg-white/10 hover:text-white">{option}</button>)}</div>}
            {user ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#b9e3d9] text-xs font-bold text-[#103a35]">
                    {user.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#fffaf2]">{user.name}</p>
                    <p className="text-xs text-[#aebcb8]">{user.email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleNav(onSignOut)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-transparent px-3 py-2 text-xs font-semibold text-[#f4efe6]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleNav(() => onOpenAuth(false))}
                  className="rounded-lg border border-white/15 bg-transparent py-2.5 text-sm font-semibold text-[#f4efe6]"
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => handleNav(() => onOpenAuth(true))}
                  className="rounded-lg bg-[#e8754f] py-2.5 text-sm font-bold text-[#111111]"
                >
                  Join cue
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
