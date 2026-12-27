import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { assetUrl } from '../utils/assetUrl';

interface MenuBoardsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type BranchMenuId = 'uno-cabuyao' | 'santa-rosa' | 'katapatan';

interface BoardPage {
  id: string;
  categoryLabel: string;
  src: string;
}

interface BranchMenuGroup {
  id: BranchMenuId;
  branchLabel: string;
  subtitle: string;
  boards: BoardPage[];
}

const BRANCH_MENUS: BranchMenuGroup[] = [
  {
    id: 'uno-cabuyao',
    branchLabel: 'Uno - Cabuyao',
    subtitle: '12 P. Burgos St., Brgy. Uno, Cabuyao',
    boards: [
      {
        id: 'uno-milk-tea',
        categoryLabel: 'Milk Tea Classic & Cream Cheese',
        src: '/assets/uno-boards/milk_tea.jpg',
      },
      {
        id: 'uno-fruit-tea',
        categoryLabel: 'Fruit Tea',
        src: '/assets/uno-boards/fruit_tea.jpg',
      },
      {
        id: 'uno-coffee-milk',
        categoryLabel: 'Cold & Hot Coffee · Milk-Based',
        src: '/assets/uno-boards/coffee_milk.jpg',
      },
      {
        id: 'uno-blended-seasalt',
        categoryLabel: 'Blended Beverages & Sea Salt Series',
        src: '/assets/uno-boards/blended_seasalt.jpg',
      },
      {
        id: 'uno-pastries-pasta',
        categoryLabel: 'Pastries & Pasta',
        src: '/assets/uno-boards/pastries_pasta.jpg',
      },
      {
        id: 'uno-snacks',
        categoryLabel: 'Snacks',
        src: '/assets/uno-boards/snacks.jpg',
      },
      {
        id: 'uno-rice-meals',
        categoryLabel: 'Rice Meals',
        src: '/assets/uno-boards/rice_meals.jpg',
      },
    ],
  },
  {
    id: 'santa-rosa',
    branchLabel: 'Santa Rosa',
    subtitle: 'Centro de San Lorenzo, Brgy. Malitlit, Santa Rosa',
    boards: [
      {
        id: 'sr-drinks',
        categoryLabel: 'Drinks Menu',
        src: '/assets/big_d_drinks_menu.jpg',
      },
      {
        id: 'sr-food',
        categoryLabel: 'Snacks, Rice Meals & Extras',
        src: '/assets/big_d_snacks_meals_extras.jpg',
      },
    ],
  },
  {
    id: 'katapatan',
    branchLabel: 'Katapatan',
    subtitle: 'Katapatan Homes, Cabuyao · Open 24 Hours',
    boards: [
      {
        id: 'kat-drinks',
        categoryLabel: 'Drinks Menu',
        src: '/assets/katapatan-boards/drinks_menu.jpg',
      },
      {
        id: 'kat-food',
        categoryLabel: 'Snacks, Rice Meals & Extras',
        src: '/assets/katapatan-boards/snacks_meals_extras.jpg',
      },
    ],
  },
];

export const MenuBoardsModal: React.FC<MenuBoardsModalProps> = ({ isOpen, onClose }) => {
  const { selectedBranchId } = useStore();
  const [activeBranchId, setActiveBranchId] = useState<BranchMenuId>('uno-cabuyao');
  const [activeBoardId, setActiveBoardId] = useState<string>('uno-milk-tea');
  const [zoomed, setZoomed] = useState(false);

  // Sync default branch selection when opened if customer is browsing one of the 3 branches
  useEffect(() => {
    if (!isOpen) return;
    let targetBranch: BranchMenuId = 'uno-cabuyao';
    if (selectedBranchId === 'santarosa') targetBranch = 'santa-rosa';
    else if (selectedBranchId === 'katapatan') targetBranch = 'katapatan';
    else if (selectedBranchId === 'unocabuyao') targetBranch = 'uno-cabuyao';

    setActiveBranchId(targetBranch);
    const group = BRANCH_MENUS.find((g) => g.id === targetBranch) || BRANCH_MENUS[0];
    setActiveBoardId(group.boards[0].id);
    setZoomed(false);
  }, [isOpen, selectedBranchId]);

  if (!isOpen) return null;

  const activeBranch =
    BRANCH_MENUS.find((g) => g.id === activeBranchId) || BRANCH_MENUS[0];
  const currentIndex = Math.max(
    0,
    activeBranch.boards.findIndex((b) => b.id === activeBoardId)
  );
  const activeBoard = activeBranch.boards[currentIndex] || activeBranch.boards[0];

  const handleSelectBranch = (branchId: BranchMenuId) => {
    setActiveBranchId(branchId);
    const group = BRANCH_MENUS.find((g) => g.id === branchId) || BRANCH_MENUS[0];
    setActiveBoardId(group.boards[0].id);
    setZoomed(false);
  };

  const stepBoard = (delta: number) => {
    const len = activeBranch.boards.length;
    const nextIdx = (currentIndex + delta + len) % len;
    setActiveBoardId(activeBranch.boards[nextIdx].id);
    setZoomed(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col"
      onClick={onClose}
    >
      {/* Top Header: ONLY 3 Branch Menu Choices + Zoom & Close */}
      <div
        className="border-b border-white/15 bg-zinc-950/95 px-4 sm:px-8 py-3.5 space-y-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Primary 3 Branch Choices */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400 mr-1">
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              <span>Branch Menu:</span>
            </span>

            {BRANCH_MENUS.map((branch) => {
              const active = branch.id === activeBranchId;
              return (
                <button
                  key={branch.id}
                  type="button"
                  onClick={() => handleSelectBranch(branch.id)}
                  className={`shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                    active
                      ? 'bg-amber-400 text-zinc-950 shadow-md shadow-amber-400/20'
                      : 'bg-zinc-900 text-zinc-300 border border-white/12 hover:border-white/30 hover:text-white'
                  }`}
                >
                  {branch.branchLabel}
                </button>
              );
            })}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0 ml-auto">
            <span className="hidden md:inline text-xs font-mono-num text-zinc-400 mr-1">
              {activeBranch.subtitle}
            </span>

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
              title="Close Menu Boards"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Secondary Category Sub-Choices for the Selected Branch */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/10">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {activeBranch.boards.map((board) => {
              const isSelected = board.id === activeBoard.id;
              return (
                <button
                  key={board.id}
                  type="button"
                  onClick={() => {
                    setActiveBoardId(board.id);
                    setZoomed(false);
                  }}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white text-zinc-950 shadow-sm'
                      : 'bg-zinc-900/80 text-zinc-400 border border-white/10 hover:text-white hover:border-white/25'
                  }`}
                >
                  {board.categoryLabel}
                </button>
              );
            })}
          </div>

          {activeBranch.boards.length > 1 && (
            <div className="hidden sm:flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => stepBoard(-1)}
                className="p-1.5 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-white/10 cursor-pointer"
                title="Previous category board"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono-num text-zinc-400 px-1">
                {currentIndex + 1} / {activeBranch.boards.length}
              </span>
              <button
                type="button"
                onClick={() => stepBoard(1)}
                className="p-1.5 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-white/10 cursor-pointer"
                title="Next category board"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Board Image Viewer */}
      <div
        className="flex-1 overflow-auto p-4 sm:p-8 flex items-start sm:items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={assetUrl(activeBoard.src)}
          alt={`${activeBranch.branchLabel} — ${activeBoard.categoryLabel}`}
          onClick={() => setZoomed((z) => !z)}
          className={`rounded-2xl border border-white/20 shadow-2xl transition-all ${
            zoomed
              ? 'max-w-none w-[1400px] cursor-zoom-out'
              : 'max-h-[76vh] w-auto object-contain cursor-zoom-in'
          }`}
        />
      </div>
    </div>
  );
};
