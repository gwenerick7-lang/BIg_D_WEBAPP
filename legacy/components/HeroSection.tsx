import React from 'react';
import { Sparkles, Flame, CupSoda, ArrowRight, Eye } from 'lucide-react';
import { MenuItem } from '../types/menu';
import { MENU_ITEMS } from '../data/menuData';
import { useStore } from '../context/StoreContext';

interface HeroSectionProps {
  onSelectItem: (item: MenuItem) => void;
  onOpenMenuBoards: () => void;
}

const FEATURED_IDS = [
  'dmt-okinawa',
  'ce-hazelnut-charcoal',
  'mb-strawberry-matcha',
  'rm-pork-tonkatsu',
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  onSelectItem,
  onOpenMenuBoards,
}) => {
  const { soldOutItemIds } = useStore();
  const featuredItems = FEATURED_IDS.map((id) =>
    MENU_ITEMS.find((m) => m.id === id)
  ).filter((m): m is MenuItem => Boolean(m));

  const scrollToMenu = () => {
    const el = document.getElementById('menu-explorer');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative overflow-hidden border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Copy Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-semibold tracking-wide uppercase">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Open Daily • Fresh Espresso &amp; Brewed Tea Hub</span>
            </div>

            <div className="space-y-3">
              <p className="text-amber-400 font-display font-bold tracking-wide text-base sm:text-lg italic">
                “Happiness starts here...”
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.05]">
                Go <span className="text-zinc-300">Juts</span> or Go{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400">
                  Daks.
                </span>
                <br />
                Crafted Your Way.
              </h1>
              <p className="text-zinc-400 text-base sm:text-lg max-w-xl leading-relaxed">
                From velvety <strong className="text-zinc-200">Cream Cheese Milk Teas</strong> and
                freshly pulled <strong className="text-zinc-200">Coffee Extractions</strong> to
                crispy barkada snacks &amp; hearty rice meals — customize every cup down to the
                sugar, ice, and toppings.
              </p>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={scrollToMenu}
                className="inline-flex items-center gap-2.5 bg-amber-400 hover:bg-amber-300 text-zinc-950 font-display font-bold px-6 py-3.5 rounded-full text-sm sm:text-base shadow-lg shadow-amber-400/20 transition-all cursor-pointer"
              >
                <span>Start Customizing</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </button>

              <button
                onClick={onOpenMenuBoards}
                className="inline-flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-white/15 px-5 py-3.5 rounded-full text-sm sm:text-base font-medium transition-all cursor-pointer"
              >
                <Eye className="w-4 h-4 text-amber-400" />
                <span>View Full Menu Board</span>
              </button>
            </div>

            {/* Signature Size & Perk Callouts */}
            <div className="grid grid-cols-3 gap-3 pt-2 max-w-lg">
              <div className="rounded-2xl bg-zinc-900/75 border border-white/10 p-3">
                <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold uppercase">
                  <CupSoda className="w-3.5 h-3.5" />
                  <span>Juts vs Daks</span>
                </div>
                <p className="text-white font-display font-bold text-sm sm:text-base mt-1">
                  16 oz &amp; 22 oz
                </p>
                <p className="text-zinc-400 text-xs">From ₱70 milk teas</p>
              </div>

              <div className="rounded-2xl bg-zinc-900/75 border border-white/10 p-3">
                <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold uppercase">
                  <Flame className="w-3.5 h-3.5" />
                  <span>Hot or Iced</span>
                </div>
                <p className="text-white font-display font-bold text-sm sm:text-base mt-1">
                  Fresh Espresso
                </p>
                <p className="text-zinc-400 text-xs">8/12 oz Hot • 16/22 Iced</p>
              </div>

              <div className="rounded-2xl bg-zinc-900/75 border border-white/10 p-3">
                <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold uppercase">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>All-Day Eats</span>
                </div>
                <p className="text-white font-display font-bold text-sm sm:text-base mt-1">
                  Snacks &amp; Rice
                </p>
                <p className="text-zinc-400 text-xs">Fries, Nachos, Tonkatsu</p>
              </div>
            </div>
          </div>

          {/* Right Hero Photography + Quick-Order Strip */}
          <div className="lg:col-span-5 space-y-4">
            <div className="relative rounded-3xl overflow-hidden border border-white/15 shadow-2xl shadow-black/70 group">
              <img
                src="/assets/hero-spread.jpg"
                alt="BIG D. Signature Drinks, Fries and Pork Tonkatsu"
                className="w-full h-68 sm:h-80 lg:h-88 object-cover group-hover:scale-103 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/25 to-transparent" />

              {/* Floating Chalkboard Badge */}
              <div className="absolute top-3.5 left-3.5 px-3 py-1.5 rounded-full bg-zinc-950/85 backdrop-blur-md border border-white/20 text-xs font-semibold text-white flex items-center gap-1.5">
                <span className="text-amber-400">★</span>
                <span>Crowd Favorites Spread</span>
              </div>

              <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between gap-2">
                <div>
                  <p className="text-xs text-amber-300 font-semibold uppercase tracking-wider">
                    House Signatures
                  </p>
                  <p className="text-white font-display font-bold text-base sm:text-lg">
                    Matcha Cream Cheese • Caramel Macchiato • Tonkatsu
                  </p>
                </div>
              </div>
            </div>

            {/* 1-Click Quick Customize Pills */}
            <div className="bg-zinc-900/70 border border-white/10 rounded-2xl p-3.5">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Quick Customize Bestsellers
                </span>
                <span className="text-[11px] text-amber-400 font-medium">Tap to order</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {featuredItems.map((item) => {
                  const soldOut = soldOutItemIds.includes(item.id);
                  const minPrice = Math.min(...item.sizes.map((s) => s.price));
                  return (
                    <button
                      key={item.id}
                      disabled={soldOut}
                      onClick={() => onSelectItem(item)}
                      className={`text-left px-3 py-2 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                        soldOut
                          ? 'bg-zinc-950/50 border-white/5 opacity-50 cursor-not-allowed'
                          : 'bg-zinc-950/80 hover:bg-zinc-800/90 border-white/10 hover:border-amber-400/40 cursor-pointer'
                      }`}
                    >
                      <span className="text-xs font-semibold text-zinc-100 truncate">
                        {item.name}
                      </span>
                      <span className="text-xs font-mono-num text-amber-400 font-bold shrink-0">
                        {soldOut ? '86' : `₱${minPrice}+`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

