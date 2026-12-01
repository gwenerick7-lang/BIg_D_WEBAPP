import React from 'react';
import { Calculator, ClipboardList, MessageCircle, Moon, Sun, Users } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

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

  // Auth portal only shows Theme Toggle (bottom-right on Web; mobile Auth renders its own top-right circle)
  if (portal === 'auth') {
    return (
      <div className="hidden md:flex fixed bottom-6 right-6 z-40">
        <ThemeToggleButton />
      </div>
    );
  }

  const mobileBottomOffset = hasMobileBottomNav ? 'bottom-20' : 'bottom-5';

  return (
    <>
      {/* Mobile Left Theme Toggle Circle (when bottom nav is shown, or utility screens) */}
      <div className={`md:hidden fixed left-4 ${mobileBottomOffset} z-30`}>
        <ThemeToggleButton mobileCircleOnly />
      </div>

      {/* Right Floating Action Stack */}
      <div
        className={`fixed right-4 md:right-6 ${mobileBottomOffset} md:bottom-6 z-30 flex flex-col items-end gap-2.5`}
      >
        {/* Desktop Theme Toggle Pill at top of right stack */}
        <div className="hidden md:block">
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
