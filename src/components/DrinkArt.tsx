import React from 'react';
import { VisualStyle } from '../types/menu';

interface DrinkArtProps {
  visual: VisualStyle;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  transparent?: boolean;
}

export const DrinkArt: React.FC<DrinkArtProps> = ({
  visual,
  size = 'md',
  transparent = false,
}) => {
  const dims =
    size === 'sm'
      ? 'w-12 h-12'
      : size === 'lg'
      ? 'w-24 h-24'
      : size === 'xl'
      ? 'w-44 h-44 sm:w-56 sm:h-56'
      : 'w-16 h-16';

  const uid = React.useId().replace(/:/g, '');

  return (
    <div
      className={`${dims} relative shrink-0 rounded-2xl flex items-center justify-center overflow-hidden ${
        transparent ? '' : 'border bd-divider shadow-inner'
      }`}
      style={
        transparent
          ? undefined
          : {
              background: `radial-gradient(circle at 30% 20%, ${visual.secondary}35, var(--bd-surface-inset) 85%)`,
            }
      }
    >
      {/* Ambient beverage glow */}
      <div
        className="absolute -bottom-3 w-1/2 h-1/4 rounded-full blur-md opacity-45 pointer-events-none"
        style={{ backgroundColor: visual.primary }}
      />

      {(visual.kind === 'milktea' || visual.kind === 'fruittea' || visual.kind === 'coffee-iced') && (
        <svg viewBox="0 0 64 64" className="w-4/5 h-4/5 drop-shadow-md">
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
          {visual.foam && (
            <path
              d="M19.5 21 H44.5 L43.8 28 C40 29.8 36 27 32 28.6 C28 30 24 27.5 20.2 28.5 Z"
              fill={visual.foam}
              opacity="0.95"
            />
          )}
          {visual.kind !== 'milktea' && (
            <>
              <rect
                x="24"
                y="26"
                width="6"
                height="6"
                rx="1.5"
                transform="rotate(-12 24 26)"
                fill="rgba(255,255,255,0.5)"
              />
              <rect
                x="33"
                y="29"
                width="6"
                height="6"
                rx="1.5"
                transform="rotate(14 33 29)"
                fill="rgba(255,255,255,0.42)"
              />
            </>
          )}
          {visual.kind === 'fruittea' && (
            <circle
              cx="35"
              cy="39"
              r="5.5"
              fill="rgba(255,255,255,0.28)"
              stroke="rgba(255,255,255,0.75)"
              strokeWidth="1.2"
            />
          )}
          {visual.hasPearls && (
            <g fill="#181210" opacity="0.9">
              <circle cx="26" cy="53" r="2.2" />
              <circle cx="31.5" cy="54" r="2.2" />
              <circle cx="37" cy="53" r="2.2" />
              <circle cx="29" cy="49.5" r="2" />
              <circle cx="34.5" cy="49.5" r="2" />
            </g>
          )}
        </svg>
      )}

      {visual.kind === 'frappe' && (
        <svg viewBox="0 0 64 64" className="w-4/5 h-4/5 drop-shadow-md">
          <defs>
            <linearGradient id={`frappe-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={visual.secondary} />
              <stop offset="100%" stopColor={visual.primary} />
            </linearGradient>
          </defs>
          <path d="M39 7 L34 23" stroke="#f5a623" strokeWidth="3.2" strokeLinecap="round" />
          <path
            d="M20 24 C20 14 26 11 32 11 C38 11 44 14 44 24 Z"
            fill={visual.foam || '#fffaf0'}
            stroke="rgba(160,160,170,0.45)"
            strokeWidth="1.2"
          />
          <path
            d="M19 24 H45 L41.5 55 C41.3 56.7 39.9 58 38.2 58 H25.8 C24.1 58 22.7 56.7 22.5 55 L19 24 Z"
            fill={`url(#frappe-${uid})`}
            stroke="rgba(255,255,255,0.5)"
            strokeWidth="1.5"
          />
          <path
            d="M23 33 Q32 38 41 32 M24 43 Q32 47 40 42"
            fill="none"
            stroke="rgba(255,255,255,0.4)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      )}

      {visual.kind === 'fries' && (
        <svg viewBox="0 0 64 64" className="w-4/5 h-4/5 drop-shadow-md">
          <rect x="21" y="12" width="5" height="24" rx="2" transform="rotate(-8 21 12)" fill="#facc15" />
          <rect x="27" y="9" width="5.5" height="26" rx="2" fill="#fbbf24" />
          <rect x="33" y="11" width="5.5" height="25" rx="2" fill="#f59e0b" />
          <rect x="39" y="13" width="5" height="23" rx="2" transform="rotate(9 39 13)" fill="#fde047" />
          <path
            d="M18 28 H46 L42 54 C41.7 56 40 57 38 57 H26 C24 57 22.3 56 22 54 L18 28 Z"
            fill="#1f1f24"
            stroke="#f5a623"
            strokeWidth="1.8"
          />
          <circle cx="32" cy="42" r="4.5" fill="#f5a623" opacity="0.95" />
        </svg>
      )}

      {visual.kind === 'snack' && (
        <svg viewBox="0 0 64 64" className="w-4/5 h-4/5 drop-shadow-md">
          <ellipse cx="32" cy="42" rx="22" ry="11" fill="#27272a" stroke="rgba(245,166,35,0.4)" strokeWidth="1.5" />
          <rect x="17" y="31" width="14" height="7" rx="3.5" transform="rotate(-14 17 31)" fill={visual.secondary} />
          <rect x="26" y="27" width="15" height="7" rx="3.5" transform="rotate(8 26 27)" fill={visual.primary} />
          <rect x="29" y="35" width="15" height="7" rx="3.5" transform="rotate(-6 29 35)" fill={visual.secondary} />
          <circle cx="44" cy="31" r="5" fill="#fef3c7" stroke="#d97706" strokeWidth="1.4" />
        </svg>
      )}

      {visual.kind === 'ricemeal' && (
        <svg viewBox="0 0 64 64" className="w-4/5 h-4/5 drop-shadow-md">
          <path d="M15 35 C15 22 49 22 49 35 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
          <ellipse cx="35" cy="30" rx="11" ry="5.5" transform="rotate(-10 35 30)" fill={visual.secondary} stroke={visual.primary} strokeWidth="2" />
          <path
            d="M12 34 H52 C51 47 43 54 32 54 C21 54 13 47 12 34 Z"
            fill="#1f1f24"
            stroke="#f5a623"
            strokeWidth="1.6"
          />
          <circle cx="25" cy="29" r="1.6" fill="#4ade80" />
          <circle cx="29" cy="27" r="1.4" fill="#4ade80" />
        </svg>
      )}

      {visual.kind === 'extra' && (
        <svg viewBox="0 0 64 64" className="w-4/5 h-4/5 drop-shadow-md">
          <circle cx="32" cy="34" r="16" fill={visual.secondary} stroke="rgba(120,120,130,0.45)" strokeWidth="1.5" />
          <circle cx="32" cy="34" r="7.5" fill={visual.primary} />
        </svg>
      )}
    </div>
  );
};
