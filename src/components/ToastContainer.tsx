import React from 'react';
import { CheckCircle2, Sparkles, AlertCircle, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-start gap-3 p-3.5 rounded-2xl bg-zinc-950/95 backdrop-blur-md border border-white/15 shadow-2xl"
        >
          {t.tone === 'emerald' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          ) : t.tone === 'rose' ? (
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          ) : (
            <Sparkles className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          )}

          <div className="flex-1 min-w-0">
            <p className="text-xs sm:text-sm font-bold text-white leading-snug">{t.title}</p>
            {t.subtitle && (
              <p className="text-xs text-zinc-400 mt-0.5 truncate">{t.subtitle}</p>
            )}
          </div>

          <button
            onClick={() => dismissToast(t.id)}
            className="text-zinc-500 hover:text-white p-0.5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};

