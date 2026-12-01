import React from 'react';
import { ActiveTab } from './Navbar';

interface FooterProps {
  onNavigate: (tab: ActiveTab) => void;
  onOpenMenuBoards: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenMenuBoards }) => {
  return (
    <footer className="border-t border-white/10 bg-zinc-950/80 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <div className="h-10 w-40 overflow-hidden flex items-center justify-center sm:justify-start">
            <img
              src="/assets/big_d_logo-removebg-preview.png"
              alt="BIG D. Coffee & Tea Hub"
              className="w-40 max-w-none h-auto brightness-0 invert opacity-90 select-none pointer-events-none"
            />
          </div>
          <div className="sm:border-l sm:border-white/15 sm:pl-4">
            <p className="text-amber-400 font-display font-bold text-sm italic">
              “Happiness starts here...”
            </p>
            <p className="text-xs text-zinc-500 mt-0.5">
              Milk Tea • Coffee Extraction • Blended Frappes • Snacks &amp; Rice Meals
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-zinc-400">
          <button
            onClick={() => onNavigate('menu')}
            className="hover:text-amber-400 transition-colors cursor-pointer"
          >
            Order Menu
          </button>
          <button
            onClick={() => onNavigate('track')}
            className="hover:text-amber-400 transition-colors cursor-pointer"
          >
            Track Order
          </button>
          <button
            onClick={onOpenMenuBoards}
            className="hover:text-amber-400 transition-colors cursor-pointer"
          >
            Official Menu Boards
          </button>
          <button
            onClick={() => onNavigate('barista')}
            className="hover:text-amber-400 transition-colors cursor-pointer"
          >
            Barista / Admin Console
          </button>
        </div>
      </div>
    </footer>
  );
};

