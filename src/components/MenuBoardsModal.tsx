import React, { useState } from 'react';
import { X, ZoomIn, ZoomOut } from 'lucide-react';

interface MenuBoardsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MenuBoardsModal: React.FC<MenuBoardsModalProps> = ({ isOpen, onClose }) => {
  const [board, setBoard] = useState<'drinks' | 'food'>('drinks');
  const [zoomed, setZoomed] = useState(false);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/88 backdrop-blur-md flex flex-col"
      onClick={onClose}
    >
      {/* Top Bar */}
      <div
        className="flex items-center justify-between px-4 sm:px-8 py-4 border-b border-white/15 bg-zinc-950/90"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2">
          <button
            onClick={() => setBoard('drinks')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              board === 'drinks'
                ? 'bg-amber-400 text-zinc-950'
                : 'bg-zinc-900 text-zinc-300 border border-white/10 hover:text-white'
            }`}
          >
            🧋 Drinks Menu Board
          </button>
          <button
            onClick={() => setBoard('food')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              board === 'food'
                ? 'bg-amber-400 text-zinc-950'
                : 'bg-zinc-900 text-zinc-300 border border-white/10 hover:text-white'
            }`}
          >
            🍟 Snacks &amp; Rice Meals Board
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoomed((z) => !z)}
            className="p-2.5 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-white/15 cursor-pointer"
            title="Toggle Zoom"
          >
            {zoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
          </button>
          <button
            onClick={onClose}
            className="p-2.5 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Board Viewer */}
      <div
        className="flex-1 overflow-auto p-4 sm:p-8 flex items-start sm:items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={
            board === 'drinks'
              ? '/assets/big_d_drinks_menu.jpg'
              : '/assets/big_d_snacks_meals_extras.jpg'
          }
          alt={board === 'drinks' ? 'BIG D. Drinks Menu Board' : 'BIG D. Snacks & Rice Meals Board'}
          onClick={() => setZoomed((z) => !z)}
          className={`rounded-2xl border border-white/20 shadow-2xl transition-all cursor-zoom-in ${
            zoomed ? 'max-w-none w-[1400px]' : 'max-h-[80vh] w-auto object-contain'
          }`}
        />
      </div>
    </div>
  );
};

