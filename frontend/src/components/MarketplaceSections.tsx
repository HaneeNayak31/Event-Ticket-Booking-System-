import { ArrowRight, Music2, Palette, PartyPopper, Salad, Trophy, Users } from 'lucide-react';

const vibes = [
  { label: 'Music', image: 'https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=700&q=85', icon: Music2 },
  { label: 'Theatre', image: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=700&q=85', icon: PartyPopper },
  { label: 'Tech & Talks', image: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=700&q=85', icon: Users },
  { label: 'Sports', image: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=700&q=85', icon: Trophy },
  { label: 'Art & Exhibitions', image: 'https://images.unsplash.com/photo-1547891654-e66ed7ebb968?auto=format&fit=crop&w=700&q=85', icon: Palette },
  { label: 'Food & Culture', image: 'https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=700&q=85', icon: Salad },
];

export function BrowseByVibe({ onSelect }: { onSelect: (label: string) => void }) {
  return (
    <section className="mt-14 border-y border-[#d5dce4] py-8">
      <div className="mb-4 flex items-end justify-between gap-4"><div><p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2b4eff]">Find your scene</p><h3 className="font-editorial mt-1 text-2xl text-[#1a1128]">Browse by vibe</h3></div><span className="hidden text-xs text-[#4e5866] sm:block">A little something for every kind of night</span></div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {vibes.map(({ label, image: imageUrl, icon: Icon }) => <button key={label} type="button" onClick={() => onSelect(label)} className="group relative aspect-[1.35] overflow-hidden rounded-md bg-[#1a1128] text-left"><img src={imageUrl} alt="" onError={(event) => { event.currentTarget.src = 'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&w=700&q=85'; }} className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" /><span className="absolute inset-0 bg-gradient-to-t from-[#1a1128]/90 via-[#1a1128]/15 to-transparent" /><span className="absolute inset-x-3 bottom-3 flex items-center gap-1.5 text-xs font-semibold text-white"><Icon className="h-3.5 w-3.5 text-[#c6f432]" />{label}</span></button>)}
      </div>
    </section>
  );
}

export function OrganizerCTA({ onCreate }: { onCreate: () => void }) {
  return <section className="mt-14 flex flex-col items-start justify-between gap-6 rounded-md bg-[#1a1128] px-6 py-8 text-white sm:flex-row sm:items-center sm:px-10"><div><p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#c6f432]">For the people making the plans</p><h3 className="font-editorial mt-2 max-w-xl text-2xl sm:text-3xl">Host with cue</h3><p className="mt-2 max-w-xl text-sm leading-relaxed text-[#9aa5b4]">Publish your event in minutes, manage guest lists, and get paid instantly.</p></div><div className="flex flex-wrap gap-2"><button type="button" onClick={onCreate} className="inline-flex items-center gap-2 rounded-md bg-[#c6f432] px-4 py-3 text-xs font-bold uppercase tracking-[0.06em] text-[#1a1128] transition hover:bg-white">Create an event <ArrowRight className="h-4 w-4" /></button><button type="button" onClick={onCreate} className="rounded-md border border-white/25 px-4 py-3 text-xs font-semibold text-white transition hover:border-[#c6f432] hover:text-[#c6f432]">See organizer tools</button></div></section>;
}
