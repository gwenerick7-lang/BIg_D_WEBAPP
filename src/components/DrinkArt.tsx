import React, { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { VisualStyle } from '../types/menu';
import { useStore } from '../context/StoreContext';
import { assetUrl } from '../utils/assetUrl';

const LazyModel3DViewer = React.lazy(() => import('./shared/Model3DViewer'));

interface DrinkArtProps {
  visual: VisualStyle;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  transparent?: boolean;
  interactive3D?: boolean;
}

export const DrinkArt: React.FC<DrinkArtProps> = ({
  visual,
  size = 'md',
  transparent = false,
  interactive3D = false,
}) => {
  const { productViewMode } = useStore();

  const dims =
    size === 'sm'
      ? 'w-12 h-12'
      : size === 'lg'
      ? 'w-32 h-32 sm:w-38 sm:h-38'
      : size === 'xl'
      ? 'w-full h-full min-h-[11rem] sm:min-h-[14rem]'
      : 'w-16 h-16';

  const uid = React.useId().replace(/:/g, '');

  // Use 3D viewer on lg/xl cards, hero, and detail view when customer selects 3D mode
  const show3D =
    productViewMode === '3d' &&
    Boolean(visual.modelUrl) &&
    (size === 'lg' || size === 'xl' || interactive3D);

  const productDropShadowStyle: React.CSSProperties = {
    filter:
      size === 'sm' || size === 'md'
        ? 'drop-shadow(0 5px 6px rgba(0, 0, 0, 0.34)) drop-shadow(0 2px 3px rgba(0, 0, 0, 0.2))'
        : 'drop-shadow(0 12px 15px rgba(0, 0, 0, 0.38)) drop-shadow(0 4px 6px rgba(0, 0, 0, 0.24))',
  };

  return (
    <div
      className={`${dims} relative shrink-0 rounded-2xl flex items-center justify-center ${
        transparent ? 'overflow-visible' : 'border bd-divider shadow-inner overflow-hidden'
      }`}
      style={
        transparent
          ? undefined
          : {
              background: `radial-gradient(circle at 30% 20%, ${visual.secondary}35, var(--bd-surface-inset) 85%)`,
            }
      }
    >
      {/* Soft grounded floor shadow / ambient glow retained under every product */}
      <div
        className="absolute bottom-1 w-3/5 h-3 rounded-full blur-md opacity-45 pointer-events-none"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}
      />

      {show3D && visual.modelUrl ? (
        <Suspense
          fallback={
            <div className="relative z-10 flex flex-col items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-950/80 border border-white/15 text-white text-[11px] font-bold shadow-lg">
              <Loader2 className="w-3.5 h-3.5 text-amber-400 animate-spin" />
              <span>Loading 3D...</span>
            </div>
          }
        >
          <LazyModel3DViewer
            modelUrl={assetUrl(visual.modelUrl)}
            fallbackImageUrl={visual.imageUrl ? assetUrl(visual.imageUrl) : undefined}
            kind={visual.kind}
            interactive={interactive3D}
          />
        </Suspense>
      ) : visual.imageUrl ? (
        <img
          src={assetUrl(visual.imageUrl)}
          alt=""
          loading="lazy"
          decoding="async"
          className="relative z-10 w-[92%] h-[92%] object-contain select-none pointer-events-none transition-transform duration-300"
          style={productDropShadowStyle}
        />
      ) : (
        <div className="relative z-10 w-4/5 h-4/5 flex items-center justify-center" style={productDropShadowStyle}>
          {(visual.kind === 'milktea' ||
            visual.kind === 'fruittea' ||
            visual.kind === 'coffee-iced' ||
            visual.kind === 'coffee-hot') && (
            <svg viewBox="0 0 64 64" className="w-full h-full">
              <defs>
                <linearGradient id={`grad-${uid}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={visual.foam || visual.secondary} />
                  <stop offset={visual.foam ? '28%' : '45%'} stopColor={visual.secondary} />
                  <stop offset="100%" stopColor={visual.primary} />
                </linearGradient>
              </defs>
              <path
                d="M36 6 L31 24"
                stroke={visual.kind === 'milktea' ? '#f5a623' : '#a1a1aa'}
                strokeWidth={visual.kind === 'milktea' ? '3.6' : '2.6'}
                strokeLinecap="round"
              />
              <rect x="17" y="16" width="30" height="4" rx="2" fill="#f4f4f5" stroke="#52525b" strokeWidth="0.8" />
              <path
                d="M19 20 H45 L41.5 55 C41.3 56.7 39.9 58 38.2 58 H25.8 C24.1 58 22.7 56.7 22.5 55 L19 20 Z"
                fill={`url(#grad-${uid})`}
                stroke="rgba(255,255,255,0.55)"
                strokeWidth="1.5"
              />
            </svg>
          )}

          {visual.kind === 'extra' && (
            <svg viewBox="0 0 64 64" className="w-full h-full">
              <ellipse cx="32" cy="38" rx="22" ry="12" fill="#1c1c20" stroke="#b57a42" strokeWidth="2" />
              <circle cx="32" cy="34" r="13" fill={visual.secondary} stroke="rgba(120,120,130,0.35)" strokeWidth="1.2" />
              <circle cx="32" cy="34" r="6.5" fill={visual.primary} />
            </svg>
          )}
        </div>
      )}
    </div>
  );
};
