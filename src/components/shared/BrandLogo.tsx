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
      <img
        src={assetUrl('/assets/big_d_logo_hd.png')}
        alt="BIG D. Coffee & Tea Hub"
        className={`${
          compact ? 'h-9 sm:h-11' : 'h-12 sm:h-14'
        } w-auto max-w-none object-contain shrink-0 transition-opacity ${
          isDark ? 'brightness-0 invert' : 'brightness-0'
        }`}
      />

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
