import React from 'react';
import {
  Box,
  Calculator,
  ClipboardList,
  Image as ImageIcon,
  MessageCircle,
  Moon,
  Sun,
  Users,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';

interface ViewModeToggleButtonProps {
  mobileCircleOnly?: boolean;
  className?: string;
}

/**
 * Floating Image / 3D View Toggle Button:
 * - Defaults to 'image' mode (fast load).
 * - Lets customers switch between 2D Image View and interactive 3D View anytime
 *   (especially helpful when 3D .glb assets take longer on slower connections).
 * - Positioned directly ON TOP of the Light/Dark Theme floating toggle button.
 */
export const ViewModeToggleButton: React.FC<ViewModeToggleButtonProps> = ({
  mobileCircleOnly = false,
  className = '',
}) => {
  const { theme, productViewMode, toggleProductViewMode, pushToast } = useStore();
  const isDark = theme === 'dark';
  const is3D = productViewMode === '3d';

  const handleToggle = () => {
    const next = is3D ? 'image' : '3d';
    toggleProductViewMode();
    pushToast({
      title: next === '3d' ? 'Switched to 3D View' : 'Switched to Image View',
      subtitle:
        next === '3d'
          ? 'Loading interactive 3D models — tap Image anytime for instant photos.'
          : 'Showing fast high-resolution Uno Cabuyao product photos.',
      tone: 'amber',
    });
  };

  if (mobileCircleOnly) {
    return (
      <button
        type="button"
        onClick={handleToggle}
        title={is3D ? 'Switch to Image View (Faster)' : 'Switch to 3D View'}
        aria-label={is3D ? 'Switch to Image View' : 'Switch to 3D View'}
        className={`w-11 h-11 rounded-full flex flex-col items-center justify-center shadow-xl transition-all cursor-pointer ${
          is3D
            ? 'bg-amber-400 text-zinc-950 border border-amber-300'
            : isDark
            ? 'bg-[#23232b] border border-white/15 text-amber-400 hover:bg-[#2c2c36]'
            : 'bg-white border border-zinc-200 text-zinc-900 hover:bg-zinc-50'
        } ${className}`}
      >
        {is3D ? <Box className="w-4 h-4 stroke-[2.3]" /> : <ImageIcon className="w-4 h-4 stroke-[2.2]" />}
        <span className="text-[9px] font-extrabold leading-none mt-0.5">
          {is3D ? '3D' : 'IMG'}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      title={
        is3D
          ? 'Currently in 3D View — click to switch back to fast Image View'
          : 'Currently in Image View — click to explore interactive 3D models'
      }
      aria-label={is3D ? 'Switch to Image View' : 'Switch to 3D View'}
      className={`inline-flex items-center gap-1 rounded-full p-1 h-10 shadow-xl transition-all cursor-pointer ${
        isDark
          ? 'bg-[#23232b] border border-white/15 text-white hover:border-amber-400/50'
          : 'bg-white border border-zinc-200 text-zinc-900 hover:border-amber-400/60'
      } ${className}`}
    >
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 h-8 rounded-full text-xs font-bold transition-all ${
          !is3D
            ? 'bg-amber-400 text-zinc-950 shadow-sm font-extrabold'
            : isDark
            ? 'text-zinc-300 hover:text-white'
            : 'text-zinc-600 hover:text-zinc-950'
        }`}
      >
        <ImageIcon className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden sm:inline">Image</span>
      </span>

      <span
        className={`inline-flex items-center gap-1.5 px-2.5 h-8 rounded-full text-xs font-bold transition-all ${
          is3D
            ? 'bg-amber-400 text-zinc-950 shadow-sm font-extrabold'
            : isDark
            ? 'text-zinc-300 hover:text-white'
            : 'text-zinc-600 hover:text-zinc-950'
        }`}
      >
        <Box className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden sm:inline">3D</span>
      </span>
    </button>
  );
};

interface ThemeToggleButtonProps {
  mobileCircleOnly?: boolean;
  className?: string;
}

/**
 * Matches the Component PDFs (`Size=Web/Mobile, Mode=Dark/Light.pdf`):
 * - Web: Pill button (`☀️ Light` on dark charcoal in Dark Mode; `🌙 Dark` on crisp white in Light Mode)
 * - Mobile: 44x44 circular icon-only button (`☀️` in Dark Mode; `🌙` in Light Mode)
 */
export const ThemeToggleButton: React.FC<ThemeToggleButtonProps> = ({
  mobileCircleOnly = false,
  className = '',
}) => {
  const { theme, toggleTheme } = useStore();
  const isDark = theme === 'dark';

  if (mobileCircleOnly) {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        className={`w-11 h-11 rounded-full flex items-center justify-center shadow-xl transition-all cursor-pointer ${
          isDark
            ? 'bg-[#23232b] border border-white/15 text-amber-400 hover:bg-[#2c2c36]'
            : 'bg-white border border-zinc-200 text-zinc-900 hover:bg-zinc-50'
        } ${className}`}
      >
        {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className={`inline-flex items-center justify-center gap-2 rounded-full shadow-xl transition-all cursor-pointer w-11 h-11 sm:w-auto sm:h-10 sm:px-4 ${
        isDark
          ? 'bg-[#23232b] border border-white/15 text-white hover:bg-[#2d2d37]'
          : 'bg-white border border-zinc-200 text-zinc-900 hover:bg-zinc-50'
      } ${className}`}
    >
      {isDark ? (
        <>
          <Sun className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="hidden sm:inline text-xs font-bold tracking-wide">Light</span>
        </>
      ) : (
        <>
          <Moon className="w-4 h-4 text-zinc-900 shrink-0" />
          <span className="hidden sm:inline text-xs font-bold tracking-wide">Dark</span>
        </>
      )}
    </button>
  );
};

interface FloatingControlsProps {
  hasMobileBottomNav?: boolean;
}

export const FloatingControls: React.FC<FloatingControlsProps> = ({
  hasMobileBottomNav = false,
}) => {
  const {
    portal,
    activeChat,
    setActiveChat,
    isCalculatorOpen,
    setIsCalculatorOpen,
  } = useStore();

  // Hide floating buttons when mobile full-screen chat is active
  if (activeChat) {
    return null;
  }

  // Auth portal shows Image/3D Toggle directly on top of Theme Toggle (bottom-right on Web)
  if (portal === 'auth') {
    return (
      <div className="hidden md:flex fixed bottom-6 right-6 z-40 flex-col items-end gap-2.5">
        <ViewModeToggleButton />
        <ThemeToggleButton />
      </div>
    );
  }

  const mobileBottomOffset = hasMobileBottomNav ? 'bottom-20' : 'bottom-5';

  return (
    <>
      {/* Mobile Left Floating Stack: Image/3D View Toggle ON TOP OF Light/Dark Theme Toggle */}
      <div
        className={`md:hidden fixed left-4 ${mobileBottomOffset} z-30 flex flex-col items-center gap-2.5`}
      >
        <ViewModeToggleButton mobileCircleOnly />
        <ThemeToggleButton mobileCircleOnly />
      </div>

      {/* Right Floating Action Stack */}
      <div
        className={`fixed right-4 md:right-6 ${mobileBottomOffset} md:bottom-6 z-30 flex flex-col items-end gap-2.5`}
      >
        {/* Desktop Image / 3D View Toggle directly ON TOP OF Desktop Light/Dark Theme Toggle */}
        <div className="hidden md:flex flex-col items-end gap-2.5">
          <ViewModeToggleButton />
          <ThemeToggleButton />
        </div>

        {/* CUSTOMER: Ask Big D. AI */}
        {portal === 'customer' && (
          <button
            type="button"
            onClick={() => setActiveChat('ai')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold text-xs sm:text-sm shadow-xl shadow-black/25 transition-all cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 stroke-[2.3]" />
            <span>Ask Big D.</span>
          </button>
        )}

        {/* STAFF: Calculator + Ask HR + Ask Manager */}
        {portal === 'staff' && (
          <>
            <button
              type="button"
              onClick={() => setIsCalculatorOpen(!isCalculatorOpen)}
              title="Open Calculator"
              className="w-10 h-10 rounded-xl bd-card shadow-xl flex items-center justify-center hover:border-amber-400 transition-all cursor-pointer"
            >
              <Calculator className="w-4 h-4 text-amber-400" />
            </button>

            <button
              type="button"
              onClick={() => setActiveChat('hr')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold text-xs shadow-xl transition-all cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 stroke-[2.3]" />
              <span className="md:hidden">HR</span>
              <span className="hidden md:inline">Ask HR</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveChat('manager')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1e1e26] hover:bg-[#292933] text-white border border-white/15 font-bold text-xs shadow-xl transition-all cursor-pointer"
            >
              <ClipboardList className="w-4 h-4 text-amber-400" />
              <span className="md:hidden">Manager</span>
              <span className="hidden md:inline">Ask Manager</span>
            </button>
          </>
        )}

        {/* ADMIN: HR + Staffs group chat */}
        {portal === 'admin' && (
          <>
            <button
              type="button"
              onClick={() => setActiveChat('hr')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold text-xs shadow-xl transition-all cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 stroke-[2.3]" />
              <span>HR</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveChat('staff-group')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1b1b22] hover:bg-[#262630] text-white border border-white/15 font-bold text-xs shadow-xl transition-all cursor-pointer"
            >
              <Users className="w-4 h-4 text-amber-400" />
              <span className="md:hidden">Staffs group</span>
              <span className="hidden md:inline">Staffs group chat</span>
            </button>
          </>
        )}
      </div>
    </>
  );
};
