import { ArrowRight, Check, Compass, Flame, Sparkles, Trophy } from 'lucide-react';

type Props = {
  categories: readonly string[];
  exploredCategories: string[];
  onExploreCategory: (category: string) => void;
};

export default function AdventureProgress({
  categories,
  exploredCategories,
  onExploreCategory,
}: Props) {
  const questCategories = categories.slice(0, 3);
  const completed = questCategories.filter((category) => exploredCategories.includes(category)).length;
  const progress = Math.round((completed / questCategories.length) * 100);
  const nextCategory = questCategories.find((category) => !exploredCategories.includes(category));
  const level = Math.max(1, Math.floor(exploredCategories.length / 2) + 1);

  return (
    <aside className="relative mt-8 overflow-hidden rounded-2xl border border-[#e2e2df] bg-white p-5 text-[#141416] shadow-[0_14px_34px_rgba(20,20,22,0.08)] sm:p-6">
      <div className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full bg-[#49c5bb]/10 blur-2xl" />
      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#49c5bb]/15 text-[#67ded3]">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#67ded3]">
                Your discovery quest
              </p>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#e27b52]/15 px-2 py-0.5 text-[10px] font-semibold text-[#ffb18b]">
                <Flame className="h-3 w-3" /> Level {level}
              </span>
            </div>
            <h3 className="mt-1 text-lg font-semibold tracking-tight sm:text-xl">
              Build your perfect week
            </h3>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#b8cbd3] sm:text-sm">
              Explore three different moods to unlock your Explorer badge and find a plan worth showing up for.
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3 rounded-xl border border-white/10 bg-black/10 px-4 py-3">
          <Trophy className="h-5 w-5 text-[#ffb36f]" />
          <div>
            <p className="text-lg font-bold leading-none">{completed * 40} XP</p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-[#9fb3bd]">Explorer points</p>
          </div>
        </div>
      </div>

      <div className="relative mt-5">
        <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-[#b8cbd3]">
          <span>{completed} of {questCategories.length} moods explored</span>
          <span>{progress}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-[#0b1b2d]">
          <div className="h-full rounded-full bg-gradient-to-r from-[#49c5bb] to-[#ffae73] transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="relative mt-5 grid gap-2 sm:grid-cols-3">
        {questCategories.map((category) => {
          const done = exploredCategories.includes(category);
          return (
            <button
              key={category}
              type="button"
              onClick={() => onExploreCategory(category)}
              className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-left text-xs font-semibold transition ${
                done
                  ? 'border-[#49c5bb]/40 bg-[#49c5bb]/10 text-[#a8eee8]'
                  : 'border-white/10 bg-white/[0.04] text-[#e1e7e8] hover:border-[#49c5bb]/50 hover:bg-[#49c5bb]/10'
              }`}
            >
              <span className="flex items-center gap-2">
                {done ? <Check className="h-3.5 w-3.5 text-[#67ded3]" /> : <Sparkles className="h-3.5 w-3.5 text-[#ffae73]" />}
                {category}
              </span>
              {!done && <ArrowRight className="h-3.5 w-3.5 text-[#91a9b3]" />}
            </button>
          );
        })}
      </div>

      {nextCategory && (
        <p className="relative mt-4 text-[11px] text-[#9fb3bd]">
          Next unlock: <span className="font-semibold text-[#ffb18b]">{nextCategory}</span> mood explorer badge
        </p>
      )}
    </aside>
  );
}
