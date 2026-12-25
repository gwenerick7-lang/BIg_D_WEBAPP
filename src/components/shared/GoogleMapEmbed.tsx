import React, { useState } from 'react';
import { ExternalLink, Layers, Navigation } from 'lucide-react';
import { BranchInfo } from '../../types/menu';
import {
  getGoogleMapsDirectionsUrl,
  getGoogleMapsEmbedUrl,
  getGoogleMapsSearchUrl,
} from '../../services/publicApis';

interface GoogleMapEmbedProps {
  branch: BranchInfo;
  heightClass?: string;
  compact?: boolean;
}

export const GoogleMapEmbed: React.FC<GoogleMapEmbedProps> = ({
  branch,
  heightClass = 'h-80 sm:h-[460px]',
  compact = false,
}) => {
  const [mapType, setMapType] = useState<'m' | 'k'>('m');
  const [zoom, setZoom] = useState<number>(compact ? 15 : 16);

  const src = getGoogleMapsEmbedUrl({
    lat: branch.lat,
    lng: branch.lng,
    label: `${branch.name} - ${branch.address}`,
    zoom,
    mapType,
  });

  const directionsUrl = getGoogleMapsDirectionsUrl(branch.lat, branch.lng, branch.address);
  const searchUrl = getGoogleMapsSearchUrl(branch.name, branch.address);

  return (
    <div
      className={`relative ${heightClass} w-full rounded-[22px] overflow-hidden border bd-divider bd-card shadow-lg`}
    >
      <iframe
        key={`${branch.id}-${mapType}-${zoom}`}
        title={`Google Map — ${branch.name}`}
        src={src}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="w-full h-full border-0"
        allowFullScreen
      />

      {/* Top Overlay Controls: Branch Pin Pill + Map/Satellite Switch */}
      {!compact && (
        <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="pointer-events-auto px-3.5 py-1.5 rounded-full bg-zinc-950/85 backdrop-blur-md border border-white/15 text-white text-xs font-bold flex items-center gap-2 shadow-lg">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse shrink-0" />
            <span className="truncate max-w-[230px] sm:max-w-xs">{branch.name}</span>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMapType((prev) => (prev === 'm' ? 'k' : 'm'))}
              className="px-3 py-1.5 rounded-full bg-zinc-950/85 hover:bg-zinc-900 backdrop-blur-md border border-white/15 text-white text-xs font-semibold flex items-center gap-1.5 shadow-lg cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              <span>{mapType === 'm' ? 'Satellite' : 'Street Map'}</span>
            </button>

            <button
              type="button"
              onClick={() => setZoom((z) => (z === 16 ? 13 : 16))}
              className="px-3 py-1.5 rounded-full bg-zinc-950/85 hover:bg-zinc-900 backdrop-blur-md border border-white/15 text-white text-xs font-semibold shadow-lg cursor-pointer"
            >
              {zoom === 16 ? 'Zoom out' : 'Zoom in'}
            </button>
          </div>
        </div>
      )}

      {/* Bottom Overlay Action Strip: Directions & Open in Google Maps */}
      {!compact && (
        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-amber-400 hover:bg-amber-300 text-zinc-950 text-xs font-extrabold shadow-xl cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Directions in Google Maps</span>
          </a>

          <a
            href={searchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-zinc-950/85 hover:bg-zinc-900 text-white border border-white/15 text-xs font-semibold shadow-xl cursor-pointer"
          >
            <span>Open Pin</span>
            <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
          </a>
        </div>
      )}
    </div>
  );
};
