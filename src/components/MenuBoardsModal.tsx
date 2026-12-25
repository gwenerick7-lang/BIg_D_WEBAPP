import React, { useState } from 'react';
import { X, ZoomIn, ZoomOut } from 'lucide-react';
import { assetUrl } from '../utils/assetUrl';

interface MenuBoardsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const BOARD_TABS = [
  { id: 'uno-milk-tea', label: '🧋 Uno · Milk Tea', src: '/assets/uno-boards/milk_tea.jpg' },
  { id: 'uno-fruit-tea', label: '🍹 Uno · Fruit Tea', src: '/assets/uno-boards/fruit_tea.jpg' },
  { id: 'uno-coffee', label: '☕ Uno · Coffee & Milk', src: '/assets/uno-boards/coffee_milk.jpg' },
  { id: 'uno-blended', label: '🥤 Uno · Blended & Sea Salt', src: '/assets/uno-boards/blended_seasalt.jpg' },
  { id: 'uno-pastries', label: '🍪 Uno · Pastries & Pasta', src: '/assets/uno-boards/pastries_pasta.jpg' },
  { id: 'uno-snacks', label: '🍟 Uno · Snacks', src: '/assets/uno-boards/snacks.jpg' },
  { id: 'uno-rice', label: '🍛 Uno · Rice Meals', src: '/assets/uno-boards/rice_meals.jpg' },
  { id: 'classic-drinks', label: '📋 Classic Drinks', src: '/assets/big_d_drinks_menu.jpg' },
  { id: 'classic-food', label: '📋 Classic Snacks & Meals', src: '/assets/big_d_snacks_meals_extras.jpg' },
] as const;

export const MenuBoardsModal: React.FC<MenuBoardsModalProps> = ({ isOpen, onClose }) => {
  const [boardId, setBoardId] = useState<string>('uno-milk-tea');
  const [zoomed, setZoomed] = useState(false);

  if (!isOpen) return null;

  const activeBoard = BOARD_TABS.find((b) => b.id === boardId) || BOARD_TABS[0];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/88 backdrop-blur-md flex flex-col"
      onClick={onClose}
    >
      {/* Top Bar */}
      <div
        className="flex items-center justify-between gap-3 px-4 sm:px-8 py-4 border-b border-white/15 bg-zinc-950/90"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          {BOARD_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setBoardId(tab.id)}
              className={`shrink-0 px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                boardId === tab.id
                  ? 'bg-amber-400 text-zinc-950'
                  : 'bg-zinc-900 text-zinc-300 border border-white/10 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            className="p-2.5 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-white/15 cursor-pointer"
            title="Toggle Zoom"
          >
            {zoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
          </button>
          <button
            type="button"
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
          src={assetUrl(activeBoard.src)}
          alt={activeBoard.label}
          onClick={() => setZoomed((z) => !z)}
          className={`rounded-2xl border border-white/20 shadow-2xl transition-all cursor-zoom-in ${
            zoomed ? 'max-w-none w-[1400px]' : 'max-h-[80vh] w-auto object-contain'
          }`}
        />
      </div>
    </div>
  );
};
