import React, { useEffect, useMemo, useState } from 'react';
import {
  GitCompareArrows,
  LineChart,
  Network,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatRuleLabel } from '../../services/loyaltyRuleService';
import { AssociationRule, RuleChangeStatus } from '../../types/apriori';
import { OilPriceTickerWidget } from './OilPriceTickerWidget';

type VisualTab = 'graph' | 'diff' | 'trend';

function statusStyle(status: RuleChangeStatus) {
  switch (status) {
    case 'new':
      return {
        label: 'NEW',
        pillCls: 'bd-badge-emerald',
        edgeColor: '#10b981',
        dashArray: undefined,
      };
    case 'modified':
      return {
        label: 'MODIFIED',
        pillCls: 'bd-badge-amber',
        edgeColor: '#f5a623',
        dashArray: undefined,
      };
    case 'retained':
      return {
        label: 'RETAINED',
        pillCls: 'bd-inset bd-text-muted',
        edgeColor: '#94a3b8',
        dashArray: '6 4',
      };
    case 'dropped':
      return {
        label: 'DROPPED',
        pillCls: 'bd-badge-rose',
        edgeColor: '#f43f5e',
        dashArray: '2 5',
      };
  }
}

function formatSignedDelta(val: number, digits = 2): string {
  const fixed = Math.abs(val).toFixed(digits);
  if (val > 0.0001) return `+${fixed}`;
  if (val < -0.0001) return `−${fixed}`;
  return `0.${'0'.repeat(digits)}`;
}

export const AdminAprioriView: React.FC<{ searchQuery: string }> = ({
  searchQuery,
}) => {
  const {
    miningRuns,
    activeMiningRun,
    associationRules,
    dailyAprioriMetrics,
    menuItems,
    latestOilTick,
    globalMaxBonusCap,
    isBatchMining,
    triggerDailyAprioriMining,
    overrideAssociationRule,
  } = useStore();

  const sortedRuns = useMemo(
    () => [...miningRuns].sort((a, b) => b.runId - a.runId),
    [miningRuns]
  );

  const [selectedRunId, setSelectedRunId] = useState<number>(
    activeMiningRun.runId
  );
  const [visualTab, setVisualTab] = useState<VisualTab>('graph');
  const [minLiftFilter, setMinLiftFilter] = useState<number>(1.0);
  const [statusFilter, setStatusFilter] = useState<'all' | RuleChangeStatus>('all');
  const [localSearch, setLocalSearch] = useState<string>('');
  const [selectedRuleId, setSelectedRuleId] = useState<number | null>(null);
  const [focusedNodeSku, setFocusedNodeSku] = useState<string | null>(null);

  // Manual override draft inputs for Selected Rule Inspector
  const [draftBonus, setDraftBonus] = useState<string>('25');
  const [draftMultiplier, setDraftMultiplier] = useState<string>('1.15');

  // Auto-follow newest run when batch job finishes
  useEffect(() => {
    setSelectedRunId(activeMiningRun.runId);
  }, [activeMiningRun.runId]);

  const currentRun =
    miningRuns.find((r) => r.runId === selectedRunId) || activeMiningRun;
  const previousRun = currentRun.previousRunId
    ? miningRuns.find((r) => r.runId === currentRun.previousRunId)
    : null;

  const runRules = useMemo(() => {
    const exact = associationRules.filter((r) => r.runId === currentRun.runId);
    if (exact.length > 0) return exact;
    // Fallback to latest snapshot if user selects an older summary-only historical run
    return associationRules.filter((r) => r.runId === activeMiningRun.runId);
  }, [associationRules, currentRun.runId, activeMiningRun.runId]);

  const combinedQuery = `${searchQuery} ${localSearch}`.trim().toLowerCase();

  const filteredRules = useMemo(() => {
    return runRules
      .filter((r) => {
        if (statusFilter !== 'all' && r.changeStatus !== statusFilter) {
          return false;
        }
        if (r.changeStatus !== 'dropped' && r.lift < minLiftFilter) {
          return false;
        }
        if (focusedNodeSku) {
          const hasNode =
            r.antecedentIds.includes(focusedNodeSku) ||
            r.consequentIds.includes(focusedNodeSku);
          if (!hasNode) return false;
        }
        if (combinedQuery) {
          const label = formatRuleLabel(r, menuItems).toLowerCase();
          const skus = [...r.antecedentIds, ...r.consequentIds]
            .join(' ')
            .toLowerCase();
          if (
            !label.includes(combinedQuery) &&
            !skus.includes(combinedQuery) &&
            !String(r.ruleId).includes(combinedQuery)
          ) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (a.changeStatus === 'dropped' && b.changeStatus !== 'dropped') return 1;
        if (a.changeStatus !== 'dropped' && b.changeStatus === 'dropped') return -1;
        return b.lift - a.lift;
      });
  }, [runRules, statusFilter, minLiftFilter, focusedNodeSku, combinedQuery, menuItems]);

  const selectedRule: AssociationRule | null = useMemo(() => {
    if (selectedRuleId !== null) {
      const found = runRules.find((r) => r.ruleId === selectedRuleId);
      if (found) return found;
    }
    return filteredRules[0] || runRules[0] || null;
  }, [selectedRuleId, runRules, filteredRules]);

  useEffect(() => {
    if (selectedRule) {
      setDraftBonus(String(selectedRule.bonusPoints));
      setDraftMultiplier(selectedRule.multiplier.toFixed(2));
    }
  }, [selectedRule]);

  // Snapshot KPI summary
  const kpis = useMemo(() => {
    const activeList = runRules.filter(
      (r) => r.isActive && r.changeStatus !== 'dropped'
    );
    const avgLift =
      activeList.length > 0
        ? activeList.reduce((s, r) => s + r.lift, 0) / activeList.length
        : 0;
    const maxLift =
      activeList.length > 0 ? Math.max(...activeList.map((r) => r.lift)) : 0;

    return {
      activeCount: activeList.length,
      newCount: runRules.filter((r) => r.changeStatus === 'new').length,
      modifiedCount: runRules.filter((r) => r.changeStatus === 'modified').length,
      retainedCount: runRules.filter((r) => r.changeStatus === 'retained').length,
      droppedCount: runRules.filter((r) => r.changeStatus === 'dropped').length,
      avgLift,
      maxLift,
    };
  }, [runRules]);

  // ==========================================================================
  // DIRECTED NODE-LINK ASSOCIATION GRAPH GEOMETRY
  // ==========================================================================
  const graphData = useMemo(() => {
    const width = 760;
    const height = 460;
    const cx = width / 2;
    const cy = height / 2;
    const rx = 275;
    const ry = 175;

    const degreeMap = new Map<string, number>();
    for (const r of filteredRules) {
      for (const sku of [...r.antecedentIds, ...r.consequentIds]) {
        degreeMap.set(sku, (degreeMap.get(sku) || 0) + 1);
      }
    }

    const skus = Array.from(degreeMap.keys());
    const nodes = skus.map((sku, idx) => {
      const angle = -Math.PI / 2 + (idx / Math.max(1, skus.length)) * Math.PI * 2;
      const x = cx + rx * Math.cos(angle);
      const y = cy + ry * Math.sin(angle);
      const item = menuItems.find((m) => m.id === sku);
      const isFood =
        item?.category === 'snacks' ||
        item?.category === 'rice-meals' ||
        item?.category === 'extras';
      const degree = degreeMap.get(sku) || 1;
      return {
        sku,
        name: item?.name || sku,
        shortName:
          (item?.name || sku).length > 18
            ? `${(item?.name || sku).slice(0, 17)}…`
            : item?.name || sku,
        x,
        y,
        isFood,
        degree,
        color: item?.visual.primary || (isFood ? '#f59e0b' : '#10b981'),
      };
    });

    const nodeBySku = new Map(nodes.map((n) => [n.sku, n]));

    // Build directed curved edges for each rule (each antecedent SKU -> consequent SKU)
    const edges: {
      id: string;
      rule: AssociationRule;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      cxCtrl: number;
      cyCtrl: number;
      labelX: number;
      labelY: number;
    }[] = [];

    filteredRules.forEach((rule, rIdx) => {
      for (const lhsSku of rule.antecedentIds) {
        for (const rhsSku of rule.consequentIds) {
          const src = nodeBySku.get(lhsSku);
          const dst = nodeBySku.get(rhsSku);
          if (!src || !dst) continue;

          const dx = dst.x - src.x;
          const dy = dst.y - src.y;
          const dist = Math.max(1, Math.hypot(dx, dy));

          // Trim endpoints so arrowhead lands cleanly on node perimeter
          const srcPad = 24;
          const dstPad = 28;
          const x1 = src.x + (dx / dist) * srcPad;
          const y1 = src.y + (dy / dist) * srcPad;
          const x2 = dst.x - (dx / dist) * dstPad;
          const y2 = dst.y - (dy / dist) * dstPad;

          // Subtle perpendicular curve offset toward center to avoid overlapping edges
          const mx = (x1 + x2) / 2;
          const my = (y1 + y2) / 2;
          const nx = -dy / dist;
          const ny = dx / dist;
          const bend = (rIdx % 2 === 0 ? 1 : -1) * 26;
          const cxCtrl = mx + nx * bend;
          const cyCtrl = my + ny * bend;

          // Quadratic Bezier midpoint at t = 0.5
          const labelX = 0.25 * x1 + 0.5 * cxCtrl + 0.25 * x2;
          const labelY = 0.25 * y1 + 0.5 * cyCtrl + 0.25 * y2;

          edges.push({
            id: `${rule.ruleId}-${lhsSku}-${rhsSku}`,
            rule,
            x1,
            y1,
            x2,
            y2,
            cxCtrl,
            cyCtrl,
            labelX,
            labelY,
          });
        }
      }
    });

    return { width, height, nodes, edges };
  }, [filteredRules, menuItems]);

  const effectiveBonusCap = Math.floor(
    globalMaxBonusCap * latestOilTick.bonusCapMultiplier
  );

  return (
    <div className="space-y-6">
      {/* Header + Action Trigger */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bd-badge-amber text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Precomputed Market Basket Engine · Async Batch Only</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-black">
            Apriori &amp; Dynamic Loyalty Rules
          </h1>
          <p className="text-sm bd-text-muted mt-1">
            Daily association rule snapshots, directed bundle graph, diffing vs previous run, and
            bounded oil-price guardrails.
          </p>
        </div>

        <button
          type="button"
          disabled={isBatchMining}
          onClick={() => triggerDailyAprioriMining({ minLift: Math.max(1.1, minLiftFilter) })}
          className="self-start lg:self-auto inline-flex items-center gap-2 px-5 py-3 rounded-full bd-btn-primary text-xs sm:text-sm cursor-pointer shadow-md"
        >
          {isBatchMining ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Mining Completed Baskets…</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              <span>Run Daily Batch Mining</span>
            </>
          )}
        </button>
      </div>

      {/* Filter & Snapshot Comparison Control Bar */}
      <div className="rounded-[20px] bd-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Snapshot Date Selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold bd-text-muted">Snapshot:</span>
            <select
              value={currentRun.runId}
              onChange={(e) => {
                setSelectedRunId(Number(e.target.value));
                setSelectedRuleId(null);
              }}
              className="bd-input rounded-xl px-3 py-2 text-xs font-mono-num font-bold"
            >
              {sortedRuns.map((r) => (
                <option key={r.runId} value={r.runId}>
                  {r.runDate} (Run #{r.runId})
                </option>
              ))}
            </select>
          </div>

          <span className="px-3 py-1.5 rounded-xl bd-inset text-xs font-mono-num bd-text-muted">
            Ref: {previousRun ? `${previousRun.runDate} (#${previousRun.runId})` : 'Baseline Run'}
          </span>

          {/* Min Lift Filter */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bd-inset text-xs">
            <span className="bd-text-muted font-semibold">Min Lift:</span>
            <input
              type="range"
              min={1.0}
              max={2.5}
              step={0.1}
              value={minLiftFilter}
              onChange={(e) => setMinLiftFilter(Number(e.target.value))}
              className="w-20 accent-amber-400 cursor-pointer"
            />
            <span className="font-mono-num font-bold w-8">
              {minLiftFilter.toFixed(2)}
            </span>
          </div>

          {/* SKU / Item Search */}
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Filter SKU or item…"
            className="bd-input rounded-xl px-3.5 py-2 text-xs w-44"
          />
        </div>

        {/* Status Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'new', label: 'New' },
              { id: 'modified', label: 'Modified' },
              { id: 'retained', label: 'Retained' },
              { id: 'dropped', label: 'Dropped' },
            ] as const
          ).map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStatusFilter(st.id)}
              className={`px-3 py-1.5 rounded-full text-xs cursor-pointer ${
                statusFilter === st.id ? 'bd-pill-active' : 'bd-pill'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* 5-Card KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="rounded-[20px] bd-card p-4 sm:p-5 space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            ACTIVE RULES
          </p>
          <p className="font-display text-3xl font-black">{kpis.activeCount}</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-mono-num font-bold bd-inset">
            {currentRun.totalTransactionsScanned} baskets scanned
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-4 sm:p-5 space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            NEW TODAY
          </p>
          <p className="font-display text-3xl font-black text-emerald-500">
            +{kpis.newCount}
          </p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-emerald">
            Emerged above {currentRun.minLift.toFixed(1)} lift
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-4 sm:p-5 space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            RETAINED / MODIFIED
          </p>
          <p className="font-display text-3xl font-black">
            {kpis.retainedCount} / {kpis.modifiedCount}
          </p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-amber">
            |ΔLift| &gt; 0.05 = Mod
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-4 sm:p-5 space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            DROPPED
          </p>
          <p className="font-display text-3xl font-black text-rose-500">
            −{kpis.droppedCount}
          </p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-rose">
            Auto-deactivated
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-4 sm:p-5 space-y-1.5 col-span-2 sm:col-span-1">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            AVG LIFT
          </p>
          <p className="font-display text-3xl font-black font-mono-num">
            {kpis.avgLift.toFixed(2)}
          </p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-mono-num font-bold bd-badge-emerald">
            Peak {kpis.maxLift.toFixed(2)}×
          </span>
        </div>
      </div>

      {/* Main 12-Col Split: Left Visual Workspace (8 cols) + Right Oil Ticker & Rule Inspector (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT PRIMARY VISUAL WORKSPACE */}
        <div className="lg:col-span-8 rounded-[20px] bd-card overflow-hidden">
          {/* Sub-Tabs Header */}
          <div className="px-5 py-4 border-b bd-divider flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {(
                [
                  { id: 'graph', label: 'Association Graph', icon: Network },
                  { id: 'diff', label: 'Daily Diff Table', icon: GitCompareArrows },
                  { id: 'trend', label: '7-Day Trend', icon: LineChart },
                ] as const
              ).map((t) => {
                const Icon = t.icon;
                const active = visualTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setVisualTab(t.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm cursor-pointer ${
                      active ? 'bd-pill-active' : 'bd-pill'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {focusedNodeSku && (
              <button
                type="button"
                onClick={() => setFocusedNodeSku(null)}
                className="px-3 py-1 rounded-full text-xs font-bold bd-badge-amber cursor-pointer"
              >
                Node filter: {menuItems.find((m) => m.id === focusedNodeSku)?.name} ✕
              </button>
            )}
          </div>

          {/* --------------------------------------------------------------- */}
          {/* TAB 1: DIRECTED NODE-LINK ASSOCIATION GRAPH                     */}
          {/* --------------------------------------------------------------- */}
          {visualTab === 'graph' && (
            <div className="p-4 sm:p-5 space-y-4">
              {graphData.nodes.length === 0 ? (
                <div className="py-16 text-center bd-text-muted text-sm">
                  No association rules match the current lift/status filter.
                </div>
              ) : (
                <div className="rounded-2xl bg-[#101015] border border-white/10 p-2 sm:p-3 overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${graphData.width} ${graphData.height}`}
                    className="w-full min-w-[600px] h-auto select-none"
                  >
                    <defs>
                      {(['new', 'modified', 'retained', 'dropped'] as RuleChangeStatus[]).map(
                        (st) => {
                          const col = statusStyle(st).edgeColor;
                          return (
                            <marker
                              key={st}
                              id={`arrow-${st}`}
                              viewBox="0 0 10 10"
                              refX="8"
                              refY="5"
                              markerWidth="6"
                              markerHeight="6"
                              orient="auto-start-reverse"
                            >
                              <path d="M 0 1 L 10 5 L 0 9 z" fill={col} />
                            </marker>
                          );
                        }
                      )}
                    </defs>

                    {/* Subtle radial backdrop grid */}
                    <circle
                      cx={graphData.width / 2}
                      cy={graphData.height / 2}
                      r={165}
                      fill="none"
                      stroke="rgba(255,255,255,0.04)"
                      strokeDasharray="4 4"
                    />
                    <circle
                      cx={graphData.width / 2}
                      cy={graphData.height / 2}
                      r={245}
                      fill="none"
                      stroke="rgba(255,255,255,0.03)"
                    />

                    {/* Directed Rule Edges */}
                    {graphData.edges.map((edge) => {
                      const st = statusStyle(edge.rule.changeStatus);
                      const isSelected = selectedRule?.ruleId === edge.rule.ruleId;
                      const strokeW = Math.min(
                        5.2,
                        Math.max(1.6, (edge.rule.lift - 0.9) * 2.1)
                      );
                      const pathD = `M ${edge.x1.toFixed(1)} ${edge.y1.toFixed(
                        1
                      )} Q ${edge.cxCtrl.toFixed(1)} ${edge.cyCtrl.toFixed(
                        1
                      )} ${edge.x2.toFixed(1)} ${edge.y2.toFixed(1)}`;

                      return (
                        <g
                          key={edge.id}
                          onClick={() => setSelectedRuleId(edge.rule.ruleId)}
                          className="cursor-pointer group"
                        >
                          {/* Wide transparent click target */}
                          <path
                            d={pathD}
                            fill="none"
                            stroke="transparent"
                            strokeWidth="14"
                          />
                          {isSelected && (
                            <path
                              d={pathD}
                              fill="none"
                              stroke={st.edgeColor}
                              strokeWidth={strokeW + 4}
                              opacity={0.28}
                            />
                          )}
                          <path
                            d={pathD}
                            fill="none"
                            stroke={st.edgeColor}
                            strokeWidth={isSelected ? strokeW + 1 : strokeW}
                            strokeDasharray={st.dashArray}
                            opacity={
                              edge.rule.changeStatus === 'dropped'
                                ? 0.55
                                : edge.rule.isActive
                                ? 0.92
                                : 0.35
                            }
                            markerEnd={`url(#arrow-${edge.rule.changeStatus})`}
                          />

                          {/* Edge Lift Pill */}
                          <g
                            transform={`translate(${edge.labelX.toFixed(
                              1
                            )}, ${edge.labelY.toFixed(1)})`}
                          >
                            <rect
                              x="-24"
                              y="-10"
                              width="48"
                              height="19"
                              rx="9"
                              fill={isSelected ? '#f5a623' : '#181820'}
                              stroke={st.edgeColor}
                              strokeWidth={isSelected ? '1.8' : '1'}
                            />
                            <text
                              textAnchor="middle"
                              dominantBaseline="central"
                              fontSize="9.5"
                              fontWeight="700"
                              fontFamily="JetBrains Mono, monospace"
                              fill={isSelected ? '#09090b' : '#f4f4f5'}
                            >
                              {edge.rule.lift.toFixed(2)}×
                            </text>
                          </g>
                        </g>
                      );
                    })}

                    {/* Product Nodes */}
                    {graphData.nodes.map((node) => {
                      const inSelectedRule =
                        selectedRule &&
                        (selectedRule.antecedentIds.includes(node.sku) ||
                          selectedRule.consequentIds.includes(node.sku));
                      const r = Math.min(24, 16 + node.degree * 2);

                      return (
                        <g
                          key={node.sku}
                          transform={`translate(${node.x.toFixed(1)}, ${node.y.toFixed(1)})`}
                          onClick={() => {
                            setFocusedNodeSku((prev) =>
                              prev === node.sku ? null : node.sku
                            );
                            const topIncident = filteredRules.find(
                              (rl) =>
                                rl.antecedentIds.includes(node.sku) ||
                                rl.consequentIds.includes(node.sku)
                            );
                            if (topIncident) setSelectedRuleId(topIncident.ruleId);
                          }}
                          className="cursor-pointer"
                        >
                          {inSelectedRule && (
                            <circle
                              r={r + 6}
                              fill="none"
                              stroke="#f5a623"
                              strokeWidth="2"
                              opacity="0.7"
                            />
                          )}
                          <circle
                            r={r}
                            fill="#181820"
                            stroke={node.isFood ? '#f5a623' : '#38bdf8'}
                            strokeWidth="2.4"
                          />
                          <circle r={r - 6} fill={node.color} opacity="0.85" />
                          <text
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize="10"
                            fontWeight="800"
                            fill="#ffffff"
                          >
                            {node.isFood ? '🍱' : '🧋'}
                          </text>

                          {/* Node Label Pill */}
                          <g transform={`translate(0, ${r + 14})`}>
                            <rect
                              x="-64"
                              y="-9"
                              width="128"
                              height="18"
                              rx="6"
                              fill="rgba(12, 12, 16, 0.88)"
                              stroke="rgba(255,255,255,0.12)"
                            />
                            <text
                              textAnchor="middle"
                              dominantBaseline="central"
                              fontSize="10"
                              fontWeight="700"
                              fill="#f4f4f5"
                            >
                              {node.shortName}
                            </text>
                          </g>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              )}

              {/* Graph Legend */}
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs bd-text-muted px-1">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-1 rounded bg-emerald-500 inline-block" /> New rule
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-1 rounded bg-amber-400 inline-block" /> Modified
                    (|ΔLift| &gt; 0.05)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 border-t-2 border-dashed border-slate-400 inline-block" />{' '}
                    Retained
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 border-t-2 border-dotted border-rose-500 inline-block" />{' '}
                    Dropped
                  </span>
                </div>
                <span>Click any edge to inspect/override · Click a node to isolate SKU</span>
              </div>
            </div>
          )}

          {/* --------------------------------------------------------------- */}
          {/* TAB 2: DAILY SNAPSHOT DIFF TABLE                                */}
          {/* --------------------------------------------------------------- */}
          {visualTab === 'diff' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="text-[11px] uppercase bd-text-muted border-b bd-divider">
                  <tr>
                    <th className="py-3 pl-5">Rule</th>
                    <th className="py-3">Status</th>
                    <th className="py-3">Support (Δ)</th>
                    <th className="py-3">Conf (Δ)</th>
                    <th className="py-3">Lift (Δ)</th>
                    <th className="py-3">Bonus</th>
                    <th className="py-3 pr-5 text-right">Active</th>
                  </tr>
                </thead>
                <tbody className="divide-y bd-divider">
                  {filteredRules.map((rule) => {
                    const st = statusStyle(rule.changeStatus);
                    const isSelected = selectedRule?.ruleId === rule.ruleId;
                    return (
                      <tr
                        key={rule.ruleId}
                        onClick={() => setSelectedRuleId(rule.ruleId)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-amber-400/12'
                            : 'hover:bg-[var(--bd-surface-elevated)]'
                        }`}
                      >
                        <td className="py-3.5 pl-5">
                          <p className="font-bold">
                            <span className="font-mono-num text-amber-500 mr-1.5">
                              #{rule.ruleId}
                            </span>
                            {formatRuleLabel(rule, menuItems)}
                          </p>
                          <p className="text-[11px] font-mono-num bd-text-muted">
                            {rule.ruleHash}
                          </p>
                        </td>

                        <td className="py-3.5">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${st.pillCls}`}
                          >
                            {st.label}
                          </span>
                        </td>

                        <td className="py-3.5 font-mono-num">
                          <span className="font-bold">{(rule.support * 100).toFixed(1)}%</span>
                          <span
                            className={`block text-[11px] ${
                              rule.supportDelta >= 0 ? 'text-emerald-500' : 'text-rose-500'
                            }`}
                          >
                            {formatSignedDelta(rule.supportDelta * 100, 1)}%
                          </span>
                        </td>

                        <td className="py-3.5 font-mono-num">
                          <span className="font-bold">
                            {(rule.confidence * 100).toFixed(1)}%
                          </span>
                          <span
                            className={`block text-[11px] ${
                              rule.confidenceDelta >= 0 ? 'text-emerald-500' : 'text-rose-500'
                            }`}
                          >
                            {formatSignedDelta(rule.confidenceDelta * 100, 1)}%
                          </span>
                        </td>

                        <td className="py-3.5 font-mono-num">
                          <span className="font-extrabold">{rule.lift.toFixed(2)}×</span>
                          <span
                            className={`block text-[11px] font-bold ${
                              rule.liftDelta >= 0 ? 'text-emerald-500' : 'text-rose-500'
                            }`}
                          >
                            {formatSignedDelta(rule.liftDelta, 2)}
                          </span>
                        </td>

                        <td className="py-3.5 font-mono-num">
                          {rule.changeStatus === 'dropped' ? (
                            <span className="bd-text-muted">—</span>
                          ) : (
                            <div>
                              <span className="font-bold text-amber-500">
                                +{rule.bonusPoints} pts
                              </span>
                              <span className="block text-[11px] bd-text-muted">
                                {rule.multiplier.toFixed(2)}× mult
                              </span>
                            </div>
                          )}
                        </td>

                        <td
                          className="py-3.5 pr-5 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            disabled={rule.changeStatus === 'dropped'}
                            onClick={() =>
                              overrideAssociationRule(rule.ruleId, {
                                isActive: !rule.isActive,
                              })
                            }
                            className={`w-10 h-5.5 rounded-full p-0.5 transition-colors ${
                              rule.changeStatus === 'dropped'
                                ? 'bg-zinc-700/30 opacity-40 cursor-not-allowed'
                                : rule.isActive
                                ? 'bg-emerald-600 cursor-pointer'
                                : 'bg-zinc-600/60 cursor-pointer'
                            }`}
                          >
                            <span
                              className={`block w-4.5 h-4.5 rounded-full bg-white transition-transform ${
                                rule.isActive ? 'translate-x-4.5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* --------------------------------------------------------------- */}
          {/* TAB 3: 7-DAY APRIORI METRICS & CHURN TREND                      */}
          {/* --------------------------------------------------------------- */}
          {visualTab === 'trend' && (
            <div className="p-5 sm:p-6 space-y-6">
              {/* Lift Trajectory Chart */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display font-extrabold text-base">
                      Daily Lift Trajectory (Avg vs Peak Lift)
                    </h3>
                    <p className="text-xs bd-text-muted">
                      Precomputed `daily_apriori_metrics` across recent mining runs
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Peak Lift
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Avg Lift
                    </span>
                  </div>
                </div>

                {(() => {
                  const recent = dailyAprioriMetrics.slice(-8);
                  const w = 660;
                  const h = 170;
                  const padX = 36;
                  const padY = 22;
                  const minY = 1.4;
                  const maxY = Math.max(3.1, ...recent.map((m) => m.maxLift + 0.15));

                  const toPt = (idx: number, val: number) => {
                    const x =
                      recent.length === 1
                        ? w / 2
                        : padX + (idx / (recent.length - 1)) * (w - padX * 2);
                    const y =
                      h - padY - ((val - minY) / (maxY - minY)) * (h - padY * 2);
                    return { x, y };
                  };

                  const avgPath = recent
                    .map((m, i) => {
                      const p = toPt(i, m.avgLift);
                      return `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                    })
                    .join(' ');

                  const maxPath = recent
                    .map((m, i) => {
                      const p = toPt(i, m.maxLift);
                      return `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                    })
                    .join(' ');

                  return (
                    <div className="rounded-2xl bd-inset p-3 overflow-x-auto">
                      <svg viewBox={`0 0 ${w} ${h}`} className="w-full min-w-[480px] h-auto">
                        <path
                          d={maxPath}
                          fill="none"
                          stroke="#f5a623"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                        <path
                          d={avgPath}
                          fill="none"
                          stroke="#10b981"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                        {recent.map((m, i) => {
                          const pAvg = toPt(i, m.avgLift);
                          const pMax = toPt(i, m.maxLift);
                          return (
                            <g key={m.metricId}>
                              <circle cx={pMax.x} cy={pMax.y} r="4" fill="#f5a623" />
                              <text
                                x={pMax.x}
                                y={pMax.y - 8}
                                textAnchor="middle"
                                fontSize="9.5"
                                fontFamily="JetBrains Mono, monospace"
                                fill="#fbbf24"
                              >
                                {m.maxLift.toFixed(2)}
                              </text>

                              <circle cx={pAvg.x} cy={pAvg.y} r="4" fill="#10b981" />
                              <text
                                x={pAvg.x}
                                y={pAvg.y + 13}
                                textAnchor="middle"
                                fontSize="9.5"
                                fontFamily="JetBrains Mono, monospace"
                                fill="#6ee7b7"
                              >
                                {m.avgLift.toFixed(2)}
                              </text>

                              <text
                                x={pAvg.x}
                                y={h - 4}
                                textAnchor="middle"
                                fontSize="9.5"
                                fill="#94a3b8"
                              >
                                {m.runDate.slice(5)}
                              </text>
                            </g>
                          );
                        })}
                      </svg>
                    </div>
                  );
                })()}
              </div>

              {/* Daily Rule Churn Stacked Bars */}
              <div className="space-y-3">
                <div>
                  <h3 className="font-display font-extrabold text-base">
                    Daily Rule Snapshot Churn
                  </h3>
                  <p className="text-xs bd-text-muted">
                    Breakdown of New, Modified, Retained, and Dropped rules per daily run
                  </p>
                </div>

                <div className="grid grid-cols-7 gap-2.5 items-end h-40 pt-3">
                  {dailyAprioriMetrics.slice(-7).map((m) => {
                    const total = Math.max(
                      1,
                      m.newRulesCount +
                        m.modifiedRulesCount +
                        m.retainedRulesCount +
                        m.droppedRulesCount
                    );
                    return (
                      <div
                        key={m.metricId}
                        className="flex flex-col items-center justify-end h-full gap-1.5"
                      >
                        <span className="text-[10px] font-mono-num font-bold">
                          {m.activeRulesCount} act
                        </span>
                        <div className="w-full max-w-[36px] flex-1 flex flex-col justify-end rounded-lg overflow-hidden bd-inset p-0.5 gap-0.5">
                          {m.newRulesCount > 0 && (
                            <div
                              style={{ height: `${(m.newRulesCount / total) * 100}%` }}
                              className="w-full bg-emerald-500 rounded-xs"
                              title={`New: ${m.newRulesCount}`}
                            />
                          )}
                          {m.modifiedRulesCount > 0 && (
                            <div
                              style={{ height: `${(m.modifiedRulesCount / total) * 100}%` }}
                              className="w-full bg-amber-400 rounded-xs"
                              title={`Modified: ${m.modifiedRulesCount}`}
                            />
                          )}
                          {m.retainedRulesCount > 0 && (
                            <div
                              style={{ height: `${(m.retainedRulesCount / total) * 100}%` }}
                              className="w-full bg-slate-500/70 rounded-xs"
                              title={`Retained: ${m.retainedRulesCount}`}
                            />
                          )}
                          {m.droppedRulesCount > 0 && (
                            <div
                              style={{ height: `${(m.droppedRulesCount / total) * 100}%` }}
                              className="w-full bg-rose-500/80 rounded-xs"
                              title={`Dropped: ${m.droppedRulesCount}`}
                            />
                          )}
                        </div>
                        <span className="text-[11px] font-mono-num bd-text-muted">
                          {m.runDate.slice(5)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT RAIL: OIL INVESTOR TICKER + SELECTED RULE INSPECTOR */}
        <div className="lg:col-span-4 space-y-5">
          {/* Compact Stock-Style Oil Price Mini-Chart with Live Guardrail Controls */}
          <OilPriceTickerWidget showControls />

          {/* Selected Rule Inspector & Manual Override Panel */}
          {selectedRule && (
            <div className="rounded-[20px] bd-card p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-mono-num uppercase tracking-widest bd-text-muted font-bold">
                    SELECTED RULE INSPECTOR
                  </p>
                  <h3 className="font-display text-lg font-extrabold mt-0.5">
                    Rule #{selectedRule.ruleId}
                  </h3>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                    statusStyle(selectedRule.changeStatus).pillCls
                  }`}
                >
                  {statusStyle(selectedRule.changeStatus).label}
                </span>
              </div>

              {/* LHS -> RHS Box */}
              <div className="rounded-2xl bd-inset p-3.5 space-y-2 text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider bd-text-muted block">
                    LHS (ANTECEDENT)
                  </span>
                  <p className="font-bold text-sm mt-0.5">
                    {selectedRule.antecedentIds
                      .map((id) => menuItems.find((m) => m.id === id)?.name || id)
                      .join(' + ')}
                  </p>
                </div>
                <div className="pt-2 border-t bd-divider">
                  <span className="text-[10px] font-bold uppercase tracking-wider bd-text-muted block">
                    RHS (CONSEQUENT)
                  </span>
                  <p className="font-bold text-sm text-amber-500 mt-0.5">
                    {selectedRule.consequentIds
                      .map((id) => menuItems.find((m) => m.id === id)?.name || id)
                      .join(' + ')}
                  </p>
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bd-inset p-2.5">
                  <p className="text-[10px] uppercase bd-text-muted font-bold">Support</p>
                  <p className="font-mono-num font-bold text-sm mt-0.5">
                    {(selectedRule.support * 100).toFixed(1)}%
                  </p>
                  <p
                    className={`text-[10px] font-mono-num ${
                      selectedRule.supportDelta >= 0 ? 'text-emerald-500' : 'text-rose-500'
                    }`}
                  >
                    {formatSignedDelta(selectedRule.supportDelta * 100, 1)}%
                  </p>
                </div>

                <div className="rounded-xl bd-inset p-2.5">
                  <p className="text-[10px] uppercase bd-text-muted font-bold">Conf</p>
                  <p className="font-mono-num font-bold text-sm mt-0.5">
                    {(selectedRule.confidence * 100).toFixed(1)}%
                  </p>
                  <p
                    className={`text-[10px] font-mono-num ${
                      selectedRule.confidenceDelta >= 0 ? 'text-emerald-500' : 'text-rose-500'
                    }`}
                  >
                    {formatSignedDelta(selectedRule.confidenceDelta * 100, 1)}%
                  </p>
                </div>

                <div className="rounded-xl bd-inset p-2.5">
                  <p className="text-[10px] uppercase bd-text-muted font-bold">Lift</p>
                  <p className="font-mono-num font-extrabold text-sm text-amber-500 mt-0.5">
                    {selectedRule.lift.toFixed(2)}×
                  </p>
                  <p
                    className={`text-[10px] font-mono-num font-bold ${
                      selectedRule.liftDelta >= 0 ? 'text-emerald-500' : 'text-rose-500'
                    }`}
                  >
                    {formatSignedDelta(selectedRule.liftDelta, 2)}
                  </p>
                </div>
              </div>

              {/* Bounded Preview */}
              <div className="rounded-xl bd-inset p-3 text-xs flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">
                    Sample ₱350 basket award:{' '}
                    <span className="font-mono-num font-bold text-amber-500">
                      +
                      {Math.min(
                        effectiveBonusCap,
                        selectedRule.bonusPoints +
                          Math.floor(350 * Math.max(0, selectedRule.multiplier - 1))
                      )}{' '}
                      bonus pts
                    </span>
                  </p>
                  <p className="text-[11px] bd-text-muted">
                    Capped at +{effectiveBonusCap} pts under current{' '}
                    {Math.round(latestOilTick.bonusCapMultiplier * 100)}% oil guardrail.
                  </p>
                </div>
              </div>

              {/* Manual Override Form */}
              {selectedRule.changeStatus !== 'dropped' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    overrideAssociationRule(selectedRule.ruleId, {
                      bonusPoints: Number(draftBonus) || 0,
                      multiplier: Number(draftMultiplier) || 1.0,
                    });
                  }}
                  className="space-y-3 pt-2 border-t bd-divider"
                >
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="text-[11px] bd-text-muted font-semibold block">
                        Bonus Points
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={120}
                        value={draftBonus}
                        onChange={(e) => setDraftBonus(e.target.value)}
                        className="w-full bd-input rounded-xl px-3 py-2 text-xs font-mono-num font-bold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] bd-text-muted font-semibold block">
                        Multiplier (1.00–2.00×)
                      </label>
                      <input
                        type="number"
                        min={1.0}
                        max={2.0}
                        step={0.05}
                        value={draftMultiplier}
                        onChange={(e) => setDraftMultiplier(e.target.value)}
                        className="w-full bd-input rounded-xl px-3 py-2 text-xs font-mono-num font-bold"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="flex-1 py-2.5 rounded-full bd-btn-primary text-xs cursor-pointer"
                    >
                      Override Points
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        overrideAssociationRule(selectedRule.ruleId, {
                          isActive: !selectedRule.isActive,
                        })
                      }
                      className={`px-4 py-2.5 rounded-full text-xs font-bold cursor-pointer ${
                        selectedRule.isActive ? 'bd-btn-secondary text-rose-500' : 'bd-btn-secondary text-emerald-500'
                      }`}
                    >
                      {selectedRule.isActive ? 'Disable Rule' : 'Enable Rule'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
