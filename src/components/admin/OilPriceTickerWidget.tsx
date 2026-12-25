import React, { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Fuel,
  Minus,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { OilTrendStatus } from '../../types/apriori';

interface OilPriceTickerWidgetProps {
  compact?: boolean;
  showControls?: boolean;
  onOpenFullConsole?: () => void;
}

function getTrendBadge(status: OilTrendStatus) {
  switch (status) {
    case 'sharp_hike':
      return {
        label: 'SPIKE NOTICE',
        cls: 'bg-rose-500/20 text-rose-300 border border-rose-500/40',
        stroke: '#f43f5e',
        fill: 'rgba(244, 63, 94, 0.22)',
      };
    case 'moderate_hike':
      return {
        label: 'CAUTIOUS HIKE',
        cls: 'bg-amber-400/20 text-amber-300 border border-amber-400/40',
        stroke: '#f5a623',
        fill: 'rgba(245, 166, 35, 0.22)',
      };
    case 'stable':
      return {
        label: 'STABLE',
        cls: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/35',
        stroke: '#10b981',
        fill: 'rgba(16, 185, 129, 0.20)',
      };
    case 'moderate_drop':
    case 'sharp_drop':
      return {
        label: 'FUEL ROLLBACK',
        cls: 'bg-sky-500/20 text-sky-300 border border-sky-500/35',
        stroke: '#38bdf8',
        fill: 'rgba(56, 189, 248, 0.20)',
      };
  }
}

export const OilPriceTickerWidget: React.FC<OilPriceTickerWidgetProps> = ({
  compact = false,
  showControls = false,
  onOpenFullConsole,
}) => {
  const {
    oilPriceTicks,
    latestOilTick,
    globalMaxBonusCap,
    updateGlobalMaxBonusCap,
    recordOilMarketScenario,
  } = useStore();

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [capDraft, setCapDraft] = useState<string>(String(globalMaxBonusCap));

  const ticks = useMemo(() => oilPriceTicks.slice(-14), [oilPriceTicks]);
  const activeTick =
    hoveredIdx !== null && ticks[hoveredIdx] ? ticks[hoveredIdx] : latestOilTick;

  const badge = getTrendBadge(latestOilTick.trendStatus);
  const effectiveCap = Math.floor(
    globalMaxBonusCap * latestOilTick.bonusCapMultiplier
  );

  // Compute SVG coordinates for 14-day investor sparkline
  const chartGeom = useMemo(() => {
    const width = 320;
    const height = compact ? 64 : 86;
    const padX = 8;
    const padY = 10;

    if (ticks.length === 0) {
      return { width, height, linePath: '', areaPath: '', points: [], minP: 70, maxP: 85 };
    }

    const prices = ticks.map((t) => t.priceValue);
    const minP = Math.min(...prices) - 0.8;
    const maxP = Math.max(...prices) + 0.8;
    const span = Math.max(1, maxP - minP);

    const points = ticks.map((t, idx) => {
      const x =
        ticks.length === 1
          ? width / 2
          : padX + (idx / (ticks.length - 1)) * (width - padX * 2);
      const y =
        height - padY - ((t.priceValue - minP) / span) * (height - padY * 2);
      return { x, y, tick: t };
    });

    const linePath = points
      .map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
      .join(' ');

    const first = points[0];
    const last = points[points.length - 1];
    const areaPath = `${linePath} L${last.x.toFixed(1)},${height} L${first.x.toFixed(
      1
    )},${height} Z`;

    return { width, height, linePath, areaPath, points, minP, maxP };
  }, [ticks, compact]);

  const isPositiveMove = activeTick.pctChange24h > 0;
  const isNegativeMove = activeTick.pctChange24h < 0;

  const uid = React.useId().replace(/:/g, '');

  return (
    <div className="rounded-[20px] bd-vip-card p-4 sm:p-5 space-y-3.5 shadow-lg">
      {/* Top Investor Ticker Row */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 text-[10px] font-mono-num uppercase tracking-widest text-zinc-400 font-bold">
            <Fuel className="w-3.5 h-3.5 text-amber-400" />
            <span>BRENT / PH FUEL GUARDRAIL</span>
          </div>

          <div className="flex items-baseline gap-2.5 mt-1">
            <span className="font-mono-num text-2xl sm:text-3xl font-black text-white">
              ${activeTick.priceValue.toFixed(2)}
            </span>
            <span
              className={`inline-flex items-center gap-0.5 text-xs font-mono-num font-bold ${
                isPositiveMove
                  ? 'text-rose-400'
                  : isNegativeMove
                  ? 'text-emerald-400'
                  : 'text-zinc-300'
              }`}
            >
              {isPositiveMove ? (
                <ArrowUpRight className="w-3.5 h-3.5" />
              ) : isNegativeMove ? (
                <ArrowDownRight className="w-3.5 h-3.5" />
              ) : (
                <Minus className="w-3 h-3" />
              )}
              {activeTick.pctChange24h >= 0
                ? `+${activeTick.pctChange24h.toFixed(2)}%`
                : `${activeTick.pctChange24h.toFixed(2)}%`}{' '}
              24h
            </span>
          </div>

          <p className="text-[11px] text-zinc-400 font-mono-num mt-0.5">
            {activeTick.recordedDate} · PH Diesel ₱
            {activeTick.localDieselPhpPerLiter.toFixed(2)}/L
          </p>
        </div>

        <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold tracking-wide ${badge.cls}`}>
          {badge.label}
        </span>
      </div>

      {/* Stock-Style 14-Day SVG Mini-Chart */}
      <div
        className="relative rounded-xl bg-black/35 border border-white/10 px-2 pt-2 pb-1"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        <svg
          viewBox={`0 0 ${chartGeom.width} ${chartGeom.height}`}
          className="w-full h-auto overflow-visible select-none"
        >
          <defs>
            <linearGradient id={`oil-grad-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={badge.stroke} stopOpacity="0.38" />
              <stop offset="100%" stopColor={badge.stroke} stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal reference gridlines */}
          <line
            x1="8"
            y1={chartGeom.height * 0.25}
            x2={chartGeom.width - 8}
            y2={chartGeom.height * 0.25}
            stroke="rgba(255,255,255,0.07)"
            strokeDasharray="3 3"
          />
          <line
            x1="8"
            y1={chartGeom.height * 0.7}
            x2={chartGeom.width - 8}
            y2={chartGeom.height * 0.7}
            stroke="rgba(255,255,255,0.07)"
            strokeDasharray="3 3"
          />

          {/* Area & Sparkline */}
          {chartGeom.areaPath && (
            <path d={chartGeom.areaPath} fill={`url(#oil-grad-${uid})`} />
          )}
          {chartGeom.linePath && (
            <path
              d={chartGeom.linePath}
              fill="none"
              stroke={badge.stroke}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Hover Crosshair + Active Dot */}
          {chartGeom.points.map((pt, idx) => {
            const isActive =
              hoveredIdx === idx ||
              (hoveredIdx === null && idx === chartGeom.points.length - 1);
            return (
              <g key={pt.tick.tickId}>
                {isActive && (
                  <>
                    <line
                      x1={pt.x}
                      y1={4}
                      x2={pt.x}
                      y2={chartGeom.height - 4}
                      stroke="rgba(255,255,255,0.22)"
                      strokeDasharray="2 2"
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="4"
                      fill={badge.stroke}
                      stroke="#0c0c0e"
                      strokeWidth="1.8"
                    />
                  </>
                )}
                {/* Invisible hit rect for smooth scrubbing */}
                <rect
                  x={pt.x - chartGeom.width / (ticks.length * 2)}
                  y={0}
                  width={chartGeom.width / ticks.length}
                  height={chartGeom.height}
                  fill="transparent"
                  className="cursor-crosshair"
                  onMouseEnter={() => setHoveredIdx(idx)}
                />
              </g>
            );
          })}
        </svg>

        <div className="flex items-center justify-between text-[10px] font-mono-num text-zinc-500 px-1 pt-0.5">
          <span>14d Low ${(chartGeom.minP + 0.8).toFixed(2)}</span>
          <span>Hover sparkline to inspect</span>
          <span>14d High ${(chartGeom.maxP - 0.8).toFixed(2)}</span>
        </div>
      </div>

      {/* Bounded Guardrail Signal Readout */}
      <div className="rounded-xl bg-white/6 border border-white/10 p-3 flex items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          {latestOilTick.bonusCapMultiplier < 1 ? (
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          ) : (
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          )}
          <div className="min-w-0">
            <p className="text-xs font-bold text-white">
              Current Bonus Limit: {Math.round(latestOilTick.bonusCapMultiplier * 100)}% (
              <span className="text-amber-400 font-mono-num">+{effectiveCap} pts</span> max)
            </p>
            <p className="text-[11px] text-zinc-400 leading-snug mt-0.5">
              Caps extra combo reward points during fuel price spikes so menu prices stay fixed.
            </p>
          </div>
        </div>

        {onOpenFullConsole && (
          <button
            type="button"
            onClick={onOpenFullConsole}
            className="shrink-0 px-3 py-1.5 rounded-full bg-amber-400 hover:bg-amber-300 text-zinc-950 text-xs font-extrabold cursor-pointer"
          >
            Inspect
          </button>
        )}
      </div>

      {/* Admin Macro Guardrail Scenario Simulator & Max Cap Control */}
      {showControls && (
        <div className="pt-2 border-t border-white/10 space-y-3">
          <div className="flex items-center justify-between text-[11px] text-zinc-400">
            <span className="font-bold uppercase tracking-wider flex items-center gap-1">
              <SlidersHorizontal className="w-3 h-3 text-amber-400" />
              <span>Simulate Fuel Price Change</span>
            </span>
            <span className="font-mono-num">Normal limit: {globalMaxBonusCap} pts</span>
          </div>

          <div className="grid grid-cols-2 gap-1.5 text-[11px]">
            {[
              {
                label: 'Sharp Hike (+3.8%)',
                sub: '0.80× cap',
                priceValue: 81.35,
                pctChange24h: 3.83,
                localDieselPhpPerLiter: 59.65,
              },
              {
                label: 'Mod Hike (+2.1%)',
                sub: '0.90× cap',
                priceValue: 79.95,
                pctChange24h: 2.1,
                localDieselPhpPerLiter: 58.75,
              },
              {
                label: 'Stable (+0.3%)',
                sub: '1.00× cap',
                priceValue: 78.55,
                pctChange24h: 0.3,
                localDieselPhpPerLiter: 58.1,
              },
              {
                label: 'Rollback (−2.4%)',
                sub: '1.00× cap',
                priceValue: 76.45,
                pctChange24h: -2.4,
                localDieselPhpPerLiter: 56.8,
              },
            ].map((sc) => {
              const active =
                Math.abs(latestOilTick.pctChange24h - sc.pctChange24h) < 0.15;
              return (
                <button
                  key={sc.label}
                  type="button"
                  onClick={() => recordOilMarketScenario(sc)}
                  className={`px-2.5 py-2 rounded-xl text-left border transition-all cursor-pointer ${
                    active
                      ? 'bg-amber-400/20 border-amber-400 text-white'
                      : 'bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  <p className="font-bold truncate">{sc.label}</p>
                  <p className="text-[10px] text-zinc-400 font-mono-num">{sc.sub}</p>
                </button>
              );
            })}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const parsed = parseInt(capDraft, 10);
              if (!Number.isNaN(parsed)) updateGlobalMaxBonusCap(parsed);
            }}
            className="flex flex-wrap items-center gap-2 pt-1"
          >
            <label className="text-[11px] text-zinc-300 whitespace-nowrap">
              Max Reward Points per Order:
            </label>
            <input
              type="number"
              min={15}
              max={150}
              value={capDraft}
              onChange={(e) => setCapDraft(e.target.value)}
              className="w-20 rounded-lg bg-black/40 border border-white/15 px-2.5 py-1 text-xs font-mono-num text-white focus:outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              className="px-3 py-1 rounded-lg bg-white/12 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
            >
              Save
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
