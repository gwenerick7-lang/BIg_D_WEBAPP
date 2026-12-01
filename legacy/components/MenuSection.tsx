import React, { useMemo, useState } from 'react';
import { Search, X, Plus, Ban, Sparkles, Flame } from 'lucide-react';
import { CATEGORIES, DRINK_ADD_ONS, MENU_ITEMS } from '../data/menuData';
import { CategoryId, ItemBadge, MenuItem } from '../types/menu';
import { useStore } from '../context/StoreContext';
import { DrinkArt } from './DrinkArt';

interface MenuSectionProps {
  onSelectItem: (item: MenuItem) => void;
}

type QuickFilter = 'all' | 'bestsellers' | 'hot' | 'cream-cheese' | 'under-100' | 'food';

const BADGE_STYLES: Record<ItemBadge, string> = {
  Bestseller: 'bg-amber-400/15 text-amber-300 border-amber-400/35',
  'Barista Pick': 'bg-emerald-400/15 text-emerald-300 border-emerald-400/35',
  'Cream Cheese': 'bg-orange-300/15 text-orange-200 border-orange-300/30',
  'Must Try': 'bg-sky-400/15 text-sky-300 border-sky-400/35',
  Signature: 'bg-fuchsia-400/15 text-fuchsia-300 border-fuchsia-400/35',
};

export const MenuSection: React.FC<MenuSectionProps> = ({ onSelectItem }) => {
  const { soldOutItemIds } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }

      if (q) {
        const catMeta = CATEGORIES.find((c) => c.id === item.category);
        const searchable = `${item.name} ${item.description} ${catMeta?.name || ''} ${(
          item.badges || []
        ).join(' ')}`.toLowerCase();
        if (!searchable.includes(q)) return false;
      }

      if (quickFilter === 'bestsellers') {
        return Boolean(item.badges && item.badges.includes('Bestseller'));
      }
      if (quickFilter === 'hot') {
        return item.sizes.some((s) => s.temp === 'Hot');
      }
      if (quickFilter === 'cream-cheese') {
        return (
          item.category === 'deluxe-milk-tea' ||
          item.category === 'cream-cheese-milk-tea' ||
          item.badges?.includes('Cream Cheese')
        );
      }
      if (quickFilter === 'under-100') {
        return item.sizes.some((s) => s.price < 100);
      }
      if (quickFilter === 'food') {
        return (
          item.category === 'snacks' ||
          item.category === 'rice-meals' ||
          item.category === 'extras'
        );
      }

      return true;
    });
  }, [selectedCategory, searchQuery, quickFilter]);

  const groupedCategories = useMemo(() => {
    return CATEGORIES.map((cat) => ({
      ...cat,
      items: filteredItems.filter((i) => i.category === cat.id),
    })).filter((cat) => cat.items.length > 0);
  }, [filteredItems]);

  return (
    <section id="menu-explorer" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Search + Quick Filters Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
        <div className="relative flex-1 max-w-xl">
          <Search className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Okinawa, Charcoal Latte, Strawberry Matcha, Tonkatsu..."
            className="w-full bg-zinc-900/90 border border-white/15 focus:border-amber-400/70 rounded-full pl-11 pr-10 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Quick Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {(
            [
              { id: 'all', label: 'All Items' },
              { id: 'bestsellers', label: '★ Bestsellers' },
              { id: 'hot', label: '🔥 Hot Options' },
              { id: 'cream-cheese', label: '🧀 Cream Cheese' },
              { id: 'under-100', label: '₱ Under ₱100' },
              { id: 'food', label: '🍱 Meals & Snacks' },
            ] as { id: QuickFilter; label: string }[]
          ).map((chip) => (
            <button
              key={chip.id}
              onClick={() => setQuickFilter(chip.id)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                quickFilter === chip.id
                  ? 'bg-white text-zinc-950 border-white'
                  : 'bg-zinc-900/70 text-zinc-300 border-white/10 hover:border-white/25'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sticky Category Rail */}
      <div className="sticky top-[68px] md:top-[66px] z-30 -mx-4 px-4 sm:mx-0 sm:px-0 py-3 bg-[#0c0c0e]/92 backdrop-blur-lg border-b border-white/10 mb-8">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-amber-400 text-zinc-950 shadow-md shadow-amber-400/20'
                : 'bg-zinc-900 text-zinc-300 border border-white/10 hover:bg-zinc-800'
            }`}
          >
            All Menu ({MENU_ITEMS.length})
          </button>

          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-amber-400 text-zinc-950 shadow-md shadow-amber-400/20'
                    : 'bg-zinc-900 text-zinc-300 border border-white/10 hover:bg-zinc-800'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty Search Fallback */}
      {groupedCategories.length === 0 && (
        <div className="text-center py-16 bg-zinc-900/50 rounded-3xl border border-white/10">
          <p className="font-display text-xl font-bold text-white mb-2">
            No menu items matched your filter
          </p>
          <p className="text-zinc-400 text-sm mb-5">
            Try clearing your search term or switching back to All Items.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setQuickFilter('all');
            }}
            className="px-5 py-2.5 rounded-full bg-amber-400 text-zinc-950 text-sm font-bold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Menu Category Sections */}
      <div className="space-y-12">
        {groupedCategories.map((cat) => (
          <div key={cat.id} className="space-y-4">
            {/* Chalkboard-style Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-2 border-b border-white/10">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="text-[11px] font-mono-num uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-white/8 text-amber-400 border border-white/10">
                    {cat.group}
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    {cat.name}
                  </h2>
                </div>
                <p className="text-zinc-400 text-sm mt-1">{cat.subtitle}</p>
              </div>
              <span className="text-xs font-mono-num text-zinc-500">
                {cat.items.length} {cat.items.length === 1 ? 'item' : 'items'}
              </span>
            </div>

            {/* Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {cat.items.map((item) => {
                const isSoldOut = soldOutItemIds.includes(item.id);
                const hasHot = item.sizes.some((s) => s.temp === 'Hot');

                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      if (!isSoldOut) onSelectItem(item);
                    }}
                    className={`group relative rounded-2xl p-4 border transition-all flex flex-col justify-between gap-4 ${
                      isSoldOut
                        ? 'bg-zinc-950/60 border-white/5 opacity-60 cursor-not-allowed'
                        : 'bg-[#151519] hover:bg-[#1b1b21] border-white/10 hover:border-amber-400/45 shadow-lg shadow-black/25 cursor-pointer'
                    }`}
                  >
                    {/* Top Row: Art + Title + Badges */}
                    <div className="flex items-start gap-3.5">
                      <DrinkArt visual={item.visual} size="md" />

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          {isSoldOut && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-rose-500/20 text-rose-300 border border-rose-500/40">
                              <Ban className="w-3 h-3" /> Sold Out
                            </span>
                          )}
                          {item.badges?.map((badge) => (
                            <span
                              key={badge}
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border ${BADGE_STYLES[badge]}`}
                            >
                              {badge}
                            </span>
                          ))}
                          {hasHot && (
                            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-orange-500/15 text-orange-300 border border-orange-500/30">
                              <Flame className="w-2.5 h-2.5" /> Hot/Iced
                            </span>
                          )}
                        </div>

                        <h3 className="font-display font-bold text-lg text-white group-hover:text-amber-300 transition-colors leading-snug">
                          {item.name}
                        </h3>
                        <p className="text-zinc-400 text-xs sm:text-sm line-clamp-2 mt-1 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    {/* Bottom Row: Chalkboard Price Matrix + Add Button */}
                    <div className="flex items-end justify-between gap-3 pt-3 border-t border-white/8">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {item.sizes.map((sz) => (
                          <div
                            key={sz.id}
                            className="px-2.5 py-1 rounded-lg bg-zinc-950/90 border border-white/8 flex items-center gap-1.5"
                          >
                            <span className="text-[11px] text-zinc-400 font-medium">
                              {sz.label}
                            </span>
                            <span className="text-xs font-mono-num font-bold text-amber-400">
                              ₱{sz.price}
                            </span>
                          </div>
                        ))}
                      </div>

                      <button
                        disabled={isSoldOut}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!isSoldOut) onSelectItem(item);
                        }}
                        className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                          isSoldOut
                            ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                            : 'bg-amber-400 group-hover:bg-amber-300 text-zinc-950 shadow-sm cursor-pointer'
                        }`}
                      >
                        <Plus className="w-3.5 h-3.5 stroke-[2.8]" />
                        <span>{isSoldOut ? 'Unavailable' : 'Customize'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Official Drink Add-Ons Chalkboard Reference Strip */}
      <div className="mt-14 rounded-3xl bg-gradient-to-br from-zinc-900 via-[#141418] to-zinc-950 border border-white/15 p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white">
              ADD ONS — Drinks Customization Menu
            </h3>
          </div>
          <span className="text-xs text-zinc-400">
            Selectable inside any drink&apos;s customizer modal
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {DRINK_ADD_ONS.map((addon) => (
            <div
              key={addon.id}
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-zinc-950/80 border border-white/10"
            >
              <div className="min-w-0 pr-2">
                <p className="text-xs sm:text-sm font-semibold text-zinc-100 truncate">
                  {addon.name}
                </p>
                {addon.subnote && (
                  <p className="text-[11px] text-zinc-500 truncate">{addon.subnote}</p>
                )}
              </div>
              <span className="text-xs font-mono-num font-bold text-amber-400 shrink-0">
                +₱{addon.price}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

