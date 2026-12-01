import React from 'react';
import {
  ShoppingBag,
  UtensilsCrossed,
  Clock,
  ChefHat,
  BookOpen,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export type ActiveTab = 'menu' | 'track' | 'barista';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenMenuBoards: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenMenuBoards,
}) => {
  const { cart, orders, myOrderIds, setIsCartOpen } = useStore();

  const totalItems = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartSubtotal = cart.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  // Live active orders for Barista badge
  const activeKitchenCount = orders.filter(
    (o) => o.status === 'pending' || o.status === 'preparing'
  ).length;

  // Customer's active in-progress orders
  const myLiveCount = orders.filter(
    (o) =>
      myOrderIds.includes(o.id) &&
      (o.status === 'pending' || o.status === 'preparing' || o.status === 'ready')
  ).length;

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#0c0c0e]/88 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        {/* Iconic pill-inspired header echoing the physical BIG D. menu board */}
        <div className="flex items-center justify-between gap-3 sm:border sm:border-white/20 sm:rounded-full sm:px-5 sm:py-1.5 sm:bg-zinc-950/60">
          {/* Official Brand Logo */}
          <button
            onClick={() => setActiveTab('menu')}
            className="flex items-center gap-2.5 group focus:outline-none cursor-pointer"
            title="BIG D. Coffee & Tea Hub"
          >
            <div className="h-11 w-38 sm:w-44 overflow-hidden flex items-center justify-start">
              <img
                src="/assets/big_d_logo-removebg-preview.png"
                alt="BIG D. Coffee & Tea Hub"
                className="w-44 sm:w-48 max-w-none h-auto brightness-0 invert opacity-95 group-hover:opacity-100 transition-opacity select-none pointer-events-none"
              />
            </div>
          </button>

          {/* Desktop Navigation Pills */}
          <nav className="hidden md:flex items-center gap-1.5 bg-zinc-900/90 p-1 rounded-full border border-white/10">
            <button
              onClick={() => setActiveTab('menu')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all cursor-pointer ${
                activeTab === 'menu'
                  ? 'bg-amber-400 text-zinc-950 font-semibold shadow-sm'
                  : 'text-zinc-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <UtensilsCrossed className="w-4 h-4" />
              <span>Order Menu</span>
            </button>

            <button
              onClick={() => setActiveTab('track')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all cursor-pointer ${
                activeTab === 'track'
                  ? 'bg-amber-400 text-zinc-950 font-semibold shadow-sm'
                  : 'text-zinc-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>Track Order</span>
              {myLiveCount > 0 && (
                <span
                  className={`px-1.5 py-0.5 text-[11px] font-mono-num rounded-full font-bold ${
                    activeTab === 'track'
                      ? 'bg-zinc-950 text-amber-400'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  }`}
                >
                  {myLiveCount}
                </span>
              )}
            </button>

            <button
              onClick={onOpenMenuBoards}
              className="flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>Menu Boards</span>
            </button>

            <button
              onClick={() => setActiveTab('barista')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all cursor-pointer ${
                activeTab === 'barista'
                  ? 'bg-white text-zinc-950 font-semibold shadow-sm'
                  : 'text-zinc-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <ChefHat className="w-4 h-4" />
              <span>Barista / Admin</span>
              {activeKitchenCount > 0 && (
                <span
                  className={`px-1.5 py-0.5 text-[11px] font-mono-num rounded-full font-bold ${
                    activeTab === 'barista'
                      ? 'bg-zinc-950 text-amber-400'
                      : 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                  }`}
                >
                  {activeKitchenCount}
                </span>
              )}
            </button>
          </nav>

          {/* Right Cart Trigger */}
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenMenuBoards}
              className="md:hidden p-2.5 rounded-full bg-zinc-900 border border-white/10 text-zinc-300 hover:text-white cursor-pointer"
              title="View Official Menu Boards"
            >
              <BookOpen className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center gap-2.5 bg-amber-400 hover:bg-amber-300 active:scale-[0.98] text-zinc-950 font-semibold px-4 py-2 rounded-full transition-all shadow-lg shadow-amber-500/15 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 stroke-[2.3]" />
              <span className="text-sm font-mono-num font-bold">
                {totalItems > 0 ? `₱${cartSubtotal}` : 'Cart'}
              </span>
              {totalItems > 0 && (
                <span className="bg-zinc-950 text-amber-400 text-xs font-mono-num font-bold px-2 py-0.5 rounded-full">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Bottom-of-Header Switcher */}
        <div className="flex md:hidden items-center justify-between gap-1.5 mt-2.5 bg-zinc-900/90 p-1 rounded-full border border-white/10">
          <button
            onClick={() => setActiveTab('menu')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-full text-xs font-medium transition-all ${
              activeTab === 'menu'
                ? 'bg-amber-400 text-zinc-950 font-semibold'
                : 'text-zinc-300'
            }`}
          >
            <UtensilsCrossed className="w-3.5 h-3.5" />
            <span>Menu</span>
          </button>

          <button
            onClick={() => setActiveTab('track')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-full text-xs font-medium transition-all ${
              activeTab === 'track'
                ? 'bg-amber-400 text-zinc-950 font-semibold'
                : 'text-zinc-300'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Track</span>
            {myLiveCount > 0 && (
              <span className="px-1.5 py-0.2 bg-emerald-500/25 text-emerald-300 rounded-full text-[10px] font-bold">
                {myLiveCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('barista')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-full text-xs font-medium transition-all ${
              activeTab === 'barista'
                ? 'bg-white text-zinc-950 font-semibold'
                : 'text-zinc-300'
            }`}
          >
            <ChefHat className="w-3.5 h-3.5" />
            <span>Barista</span>
            {activeKitchenCount > 0 && (
              <span className="px-1.5 py-0.2 bg-amber-400/25 text-amber-300 rounded-full text-[10px] font-bold">
                {activeKitchenCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

