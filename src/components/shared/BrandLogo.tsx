import React from 'react';
import { useStore } from '../../context/StoreContext';
import { assetUrl } from '../../utils/assetUrl';

interface BrandLogoProps {
  forceDarkSurface?: boolean;
  badge?: 'Staff' | 'Admin';
  onClick?: () => void;
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  forceDarkSurface = false,
  badge,
  onClick,
  compact = false,
}) => {
  const { theme } = useStore();
  const isDark = forceDarkSurface || theme === 'dark';

  return (
    <div
      onClick={onClick}
      className={`inline-flex items-center gap-2.5 select-none ${onClick ? 'cursor-pointer group' : ''}`}
    >
      <div
        className={`${
          compact ? 'h-9 w-32 sm:w-36' : 'h-10 w-36 sm:w-42'
        } overflow-hidden flex items-center justify-start`}
      >
        <img
          src={assetUrl('/assets/big_d_logo-removebg-preview.png')}
          alt="BIG D. Coffee & Tea Hub"
          className={`${
            compact ? 'w-38 sm:w-42' : 'w-42 sm:w-46'
          } max-w-none h-auto transition-opacity ${
            isDark ? 'brightness-0 invert opacity-95 group-hover:opacity-100' : 'brightness-0 opacity-90 group-hover:opacity-100'
          }`}
        />
      </div>

      {badge === 'Staff' && (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bd-badge-emerald">
          Staff
        </span>
      )}
      {badge === 'Admin' && (
        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-amber-400 text-zinc-950">
          Admin
        </span>
      )}
    </div>
  );
};
