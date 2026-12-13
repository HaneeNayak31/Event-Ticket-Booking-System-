import { useEffect, useState } from 'react';
import { Calendar, Compass, Music, Palette, Cpu, Theater, Trophy, Utensils } from 'lucide-react';
import { EventItem } from '../types';
import { getEventImage } from '../eventImages';

type Props = {
  event: Pick<EventItem, 'category' | 'eventCode' | 'name' | 'venue' | 'imageUrl'>;
  className?: string;
  priority?: boolean;
};

const fallbackTheme: Record<string, { bg: string; accent: string }> = {
  music: { bg: 'from-[#182c27] via-[#1f3b34] to-[#2c4f46]', accent: 'text-[#e4a16f]' },
  technology: { bg: 'from-[#17252a] via-[#1d343b] to-[#284750]', accent: 'text-[#9bd1c4]' },
  theatre: { bg: 'from-[#2a1f1d] via-[#3d2925] to-[#52352f]', accent: 'text-[#e4a16f]' },
  sports: { bg: 'from-[#192b24] via-[#213d32] to-[#2b5243]', accent: 'text-[#b8ded2]' },
  art: { bg: 'from-[#252420] via-[#36342e] to-[#4b483f]', accent: 'text-[#e4a16f]' },
  food: { bg: 'from-[#282019] via-[#3b2e23] to-[#523e2e]', accent: 'text-[#e8b48a]' },
};

function CategoryGlyph({ category }: { category: string }) {
  const props = { className: 'h-6 w-6 opacity-80', strokeWidth: 1.6 };
  switch (category.toLowerCase()) {
    case 'music':
      return <Music {...props} />;
    case 'technology':
      return <Cpu {...props} />;
    case 'theatre':
      return <Theater {...props} />;
    case 'sports':
      return <Trophy {...props} />;
    case 'art':
      return <Palette {...props} />;
    case 'food':
      return <Utensils {...props} />;
    default:
      return <Calendar {...props} />;
  }
}

export default function EventImage({ event, className = '', priority = false }: Props) {
  const src = event.imageUrl || getEventImage(event.category, event.eventCode);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed) {
    const theme = fallbackTheme[event.category.toLowerCase()] ?? {
      bg: 'from-[#182522] via-[#213530] to-[#2b4740]',
      accent: 'text-[#b8ded2]',
    };

    return (
      <div
        className={`relative flex flex-col justify-between overflow-hidden bg-gradient-to-br p-5 text-white ${theme.bg} ${className}`}
        role="img"
        aria-label={`${event.name} — ${event.category}`}
      >
        <div className="flex items-center justify-between">
          <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] ${theme.accent}`}>
            <Compass className="h-3.5 w-3.5" />
            {event.category}
          </span>
          <span className={theme.accent}>
            <CategoryGlyph category={event.category} />
          </span>
        </div>
        <div>
          <p className="font-editorial text-lg leading-snug text-white/95 line-clamp-2">{event.name}</p>
          <p className="mt-1 text-xs text-white/65 truncate">{event.venue}</p>
        </div>
      </div>
    );
  }

  return (
    <img
      key={src}
      src={src}
      alt={event.name}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
