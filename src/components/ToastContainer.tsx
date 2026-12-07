import React from 'react';
import { AlertCircle, CheckCircle2, Sparkles, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-20 right-4 sm:right-6 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-start gap-3 p-3.5 rounded-2xl bd-card shadow-2xl border-amber-400/35"
        >
          {t.tone === 'emerald' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
          ) : t.tone === 'rose' ? (
            <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
          ) : (
            <Sparkles className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          )}

          <div className="flex-1 min-w-0">
            <p className="text-xs sm:text-sm font-bold leading-snug">{t.title}</p>
            {t.subtitle && (
              <p className="text-xs bd-text-muted mt-0.5 truncate">{t.subtitle}</p>
            )}
          </div>

          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            className="bd-text-muted hover:text-amber-500 p-0.5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
