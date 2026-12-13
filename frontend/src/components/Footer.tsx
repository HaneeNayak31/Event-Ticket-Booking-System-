import { EVENT_CATEGORIES } from '../utils/format';
import { View } from '../types';
import CueBrand from './CueBrand';

type Props = {
  onNavigate: (view: View) => void;
  onSelectCategory: (category: string) => void;
  onSelectCity?: (city: string) => void;
  isAdmin?: boolean;
};

export default function Footer({ onNavigate, onSelectCategory, onSelectCity, isAdmin = false }: Props) {
  const cities = ['Mumbai', 'Delhi', 'Bengaluru', 'Pune', 'Hyderabad', 'Chennai'];
  const support = ['Help Center', 'Refund Policy', 'Terms', 'Privacy'];

  return (
    <footer className="border-t border-white/10 bg-[#1a1128] text-[#eef1f4]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <CueBrand compact />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#9aa5b4]">
              The easiest way to find the next thing worth showing up for.
            </p>
            <span className="mt-7 inline-block h-1 w-12 bg-[#c6f432]" />
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#eef1f4]">Discover</p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#9aa5b4]">
              {cities.map((city) => <li key={city}><button type="button" onClick={() => { onNavigate('discover'); onSelectCity?.(city); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="transition hover:text-[#c6f432]">Events in {city}</button></li>)}
              {EVENT_CATEGORIES.slice(0, 2).map((category) => <li key={category}><button type="button" onClick={() => { onNavigate('discover'); onSelectCategory(category); }} className="transition hover:text-[#c6f432]">{category}</button></li>)}
            </ul>
          </div>

          {isAdmin && <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#eef1f4]">For organizers</p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#9aa5b4]">
              <li><button type="button" onClick={() => onNavigate('admin')} className="transition hover:text-[#c6f432]">Create an event</button></li>
              <li><button type="button" onClick={() => onNavigate('admin')} className="transition hover:text-[#c6f432]">Organizer tools</button></li>
              <li><span>Pricing &amp; payouts</span></li>
              <li><span>Marketing resources</span></li>
            </ul>
          </div>}

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#eef1f4]">Support &amp; legal</p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#9aa5b4]">
              {support.map((item) => <li key={item}><button type="button" className="transition hover:text-[#c6f432]">{item}</button></li>)}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#9aa5b4] sm:flex-row">
          <p>© {new Date().getFullYear()} cue. Live event discovery &amp; ticketing.</p>
          <p>Made for nights worth remembering.</p>
        </div>
      </div>
    </footer>
  );
}
