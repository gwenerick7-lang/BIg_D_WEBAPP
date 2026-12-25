import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Navigation, Plus, Search, Sparkles, X } from 'lucide-react';
import { CATEGORIES } from '../../data/menuData';
import {
  PublicHoliday,
  fetchPhilippineHolidays,
  getGoogleMapsDirectionsUrl,
  useLiveClock,
} from '../../services/publicApis';
import { CategoryId, Order, OrderStatus } from '../../types/menu';
import { formatRuleLabel } from '../../services/loyaltyRuleService';
import { useStore } from '../../context/StoreContext';
import { GoogleMapEmbed } from '../shared/GoogleMapEmbed';
import { OilPriceTickerWidget } from './OilPriceTickerWidget';
import { assetUrl } from '../../utils/assetUrl';

function orderStatusBadge(st: OrderStatus) {
  switch (st) {
    case 'pending':
      return { label: 'New', cls: 'bd-badge-rose' };
    case 'preparing':
      return { label: 'Preparing', cls: 'bd-badge-amber' };
    case 'ready':
      return { label: 'Ready', cls: 'bd-badge-emerald' };
    case 'out-for-delivery':
      return { label: 'Out for delivery', cls: 'bd-badge-emerald' };
    case 'flagged':
      return { label: 'Flagged', cls: 'bg-rose-600 text-white' };
    case 'completed':
      return { label: 'Completed', cls: 'bd-inset bd-text-muted' };
    case 'cancelled':
      return { label: 'Cancelled', cls: 'bd-badge-rose' };
  }
}

// ============================================================================
// A1 / Am1: ADMIN DASHBOARD
// ============================================================================
export const AdminDashboardView: React.FC<{ searchQuery: string }> = ({ searchQuery }) => {
  const {
    orders,
    branches,
    menuItems,
    activeMiningRun,
    activeAssociationRules,
    setAdminScreen,
    updateOrderStatus,
    pushToast,
  } = useStore();
  const clock = useLiveClock();
  const [orderFilter, setOrderFilter] = useState<'all' | 'pending' | 'flagged'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>(['BD-2042', 'BD-2037']);

  const hourlyBars = [22, 38, 46, 42, 54, 96, 82, 50, 38, 48, 56, 62, 66, 44, 30, 18];

  const visibleOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders
      .filter((o) => {
        if (orderFilter === 'pending' && o.status !== 'pending') return false;
        if (orderFilter === 'flagged' && o.status !== 'flagged') return false;
        if (q && !`${o.id} ${o.customerName} ${o.branchName}`.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      })
      .slice(0, 6);
  }, [orders, orderFilter, searchQuery]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-black">Dashboard</h1>
        <p className="text-sm bd-text-muted mt-1">
          All 4 branches · {clock.formattedDate} · {clock.formattedTime} PHT
        </p>
      </div>

      {/* Mobile Filter Row (`Am1`) */}
      <div className="flex md:hidden items-center gap-2 overflow-x-auto no-scrollbar">
        <span className="px-4 py-1.5 rounded-full text-xs bd-pill-active">Today</span>
        <span className="px-4 py-1.5 rounded-full text-xs bd-pill">All branches ▾</span>
        <button
          type="button"
          onClick={() => pushToast({ title: 'Exported Dashboard CSV', tone: 'emerald' })}
          className="px-4 py-1.5 rounded-full text-xs bd-pill cursor-pointer"
        >
          Export CSV
        </button>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            SALES TODAY
          </p>
          <p className="font-display text-3xl font-black">₱18,420</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-emerald">
            +12% vs last Wed
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">ORDERS</p>
          <p className="font-display text-3xl font-black">71</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-emerald">
            +8% vs last Wed
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            AVG. ORDER
          </p>
          <p className="font-display text-3xl font-black">₱259</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-rose">
            −3% vs last Wed
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            POINTS ISSUED
          </p>
          <p className="font-display text-3xl font-black">1,842</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-emerald">
            +15% vs last Wed
          </span>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Sales by Hour (16 bars) */}
        <div className="lg:col-span-8 rounded-[20px] bd-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-extrabold">Sales by hour</h2>
              <p className="text-xs bd-text-muted">Lunch rush peaks at 12 PM</p>
            </div>
            <span className="self-start px-3 py-1 rounded-full text-xs font-bold bd-badge-amber">
              Peak ₱2,310 at 12 PM
            </span>
          </div>

          <div className="h-44 flex items-end gap-1.5 sm:gap-2 pt-4">
            {hourlyBars.map((h, idx) => {
              const isPeak = idx === 5;
              return (
                <div
                  key={idx}
                  style={{ height: `${h}%` }}
                  className={`flex-1 rounded-t-md transition-all ${
                    isPeak ? 'bg-amber-400' : 'bg-emerald-600/80'
                  }`}
                />
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs bd-text-muted">
            <span>7 AM</span>
            <span>12 PM</span>
            <span>5 PM</span>
            <span>10 PM</span>
          </div>
        </div>

        {/* Sales by Branch */}
        <div className="lg:col-span-4 rounded-[20px] bd-card p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-lg font-extrabold">Sales by branch</h2>
          <div className="space-y-4">
            {branches.map((b) => {
              const pct = Math.min(100, Math.round((b.salesToday / 10000) * 100));
              return (
                <div key={b.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="font-bold">{b.name.replace(' Hub', '')}</span>
                    <span className="bd-text-muted font-mono-num">
                      ₱{b.salesToday.toLocaleString()} · {b.ordersToday} orders
                    </span>
                  </div>
                  <div className="h-2 rounded-full bd-inset overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full bg-amber-400 rounded-full"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Apriori Bundle Pulse + Stock-Style Oil Price Guardrail Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 rounded-[20px] bd-card p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-amber mb-1.5">
                <Sparkles className="w-3 h-3" />
                <span>Snapshot #{activeMiningRun.runId} · {activeMiningRun.runDate}</span>
              </div>
              <h2 className="font-display text-lg font-extrabold">
                Active Apriori Bundle Boosters
              </h2>
              <p className="text-xs bd-text-muted">
                +{activeMiningRun.newRulesCount} new · {activeMiningRun.modifiedRulesCount} modified
                · −{activeMiningRun.droppedRulesCount} dropped today (zero checkout latency)
              </p>
            </div>

            <button
              type="button"
              onClick={() => setAdminScreen('apriori')}
              className="px-4 py-2 rounded-full bd-btn-primary text-xs cursor-pointer"
            >
              Open Graph &amp; Diffs
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeAssociationRules
              .filter((r) => r.isActive && r.changeStatus !== 'dropped')
              .sort((a, b) => b.lift - a.lift)
              .slice(0, 4)
              .map((rule) => (
                <div
                  key={rule.ruleId}
                  onClick={() => setAdminScreen('apriori')}
                  className="rounded-2xl bd-inset p-3.5 flex items-center justify-between gap-2 hover:border-amber-400/50 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-xs sm:text-sm truncate">
                      {formatRuleLabel(rule, menuItems)}
                    </p>
                    <p className="text-[11px] font-mono-num bd-text-muted mt-0.5">
                      Lift {rule.lift.toFixed(2)}× · Conf {(rule.confidence * 100).toFixed(0)}% ·{' '}
                      <span className="uppercase">{rule.changeStatus}</span>
                    </p>
                  </div>
                  <span className="shrink-0 px-2.5 py-1 rounded-full text-xs font-mono-num font-bold bd-badge-emerald">
                    +{rule.bonusPoints} pts
                  </span>
                </div>
              ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <OilPriceTickerWidget
            compact
            onOpenFullConsole={() => setAdminScreen('apriori')}
          />
        </div>
      </div>

      {/* Bottom Split: Orders Table + Needs Attention & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Orders Card */}
        <div className="lg:col-span-8 rounded-[20px] bd-card overflow-hidden">
          <div className="p-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-extrabold">Orders</h2>
            <div className="flex items-center gap-2">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'pending', label: 'New 2' },
                  { id: 'flagged', label: 'Flagged 1' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setOrderFilter(f.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs cursor-pointer ${
                    orderFilter === f.id ? 'bd-pill-active' : 'bd-pill'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Bulk Selection Bar */}
          {selectedIds.length > 0 && (
            <div className="hidden sm:flex items-center justify-between px-5 py-2.5 bg-[#18181f] text-white text-xs">
              <span className="font-bold">{selectedIds.length} selected</span>
              <div className="flex items-center gap-4 font-semibold">
                <button
                  type="button"
                  onClick={() => pushToast({ title: 'Reassigned selected tickets', tone: 'amber' })}
                  className="hover:text-amber-400 cursor-pointer"
                >
                  Reassign
                </button>
                <button
                  type="button"
                  onClick={() => pushToast({ title: 'Exported selected tickets', tone: 'emerald' })}
                  className="hover:text-amber-400 cursor-pointer"
                >
                  Export
                </button>
                <button
                  type="button"
                  onClick={() => {
                    selectedIds.forEach((id) => updateOrderStatus(id, 'cancelled'));
                    setSelectedIds([]);
                  }}
                  className="text-rose-400 hover:underline cursor-pointer"
                >
                  Cancel orders
                </button>
              </div>
            </div>
          )}

          {/* Desktop Table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[11px] uppercase tracking-wider bd-text-muted border-y bd-divider">
                <tr>
                  <th className="py-3 pl-5 w-10" />
                  <th className="py-3">Order</th>
                  <th className="py-3">Branch</th>
                  <th className="py-3">Type</th>
                  <th className="py-3">Staff</th>
                  <th className="py-3">Total</th>
                  <th className="py-3 pr-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y bd-divider">
                {visibleOrders.map((ord) => {
                  const badge = orderStatusBadge(ord.status);
                  const checked = selectedIds.includes(ord.id);
                  return (
                    <tr key={ord.id}>
                      <td className="py-3.5 pl-5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSelect(ord.id)}
                          className="w-4 h-4 accent-amber-400 rounded"
                        />
                      </td>
                      <td className="py-3.5 font-mono-num font-bold">{ord.id}</td>
                      <td className="py-3.5">{ord.branchName.replace(' Hub', '')}</td>
                      <td className="py-3.5">
                        {ord.fulfillmentType === 'delivery' ? 'Delivery' : 'Pick up'}
                      </td>
                      <td className="py-3.5">{ord.assignedStaff || 'Rica S.'}</td>
                      <td className="py-3.5 font-mono-num font-bold">₱{ord.total}</td>
                      <td className="py-3.5 pr-5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Compact List (`Am1`) */}
          <div className="sm:hidden divide-y bd-divider px-4">
            {visibleOrders.slice(0, 5).map((ord) => {
              const badge = orderStatusBadge(ord.status);
              return (
                <div key={ord.id} className="py-3 flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium truncate">
                    <strong className="font-mono-num">{ord.id}</strong> ·{' '}
                    {ord.fulfillmentType === 'delivery' ? 'Delivery' : 'Pick up'} ·{' '}
                    {ord.branchName.replace(' Hub', '')}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`px-2 py-0.5 rounded-full font-bold ${badge.cls}`}>
                      {badge.label}
                    </span>
                    <span className="font-mono-num font-bold">₱{ord.total}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="px-5 py-3.5 border-t bd-divider flex items-center justify-between text-xs">
            <span className="bd-text-muted">Showing {visibleOrders.length} of 71 orders</span>
            <button
              type="button"
              onClick={() => setAdminScreen('orders')}
              className="font-bold text-amber-500 hover:underline cursor-pointer"
            >
              View all orders →
            </button>
          </div>
        </div>

        {/* Right Stack: Needs Attention + Admin-Only Actions */}
        <div className="lg:col-span-4 space-y-5">
          <div className="rounded-[20px] bd-card p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-extrabold">Needs attention</h2>
              <span className="w-6 h-6 rounded-full bg-rose-500 text-white text-xs font-bold flex items-center justify-center">
                3
              </span>
            </div>

            <div className="rounded-2xl bd-inset p-4 space-y-2">
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-600 text-white">
                Flagged by staff
              </span>
              <p className="font-display font-bold text-sm">BD-2037 · Katapatan Hub</p>
              <p className="text-xs bd-text-muted">
                Customer says the blended drink size was wrong. Dan P. asked for a refund review.
              </p>
              <button
                type="button"
                onClick={() => setAdminScreen('orders')}
                className="px-4 py-1.5 rounded-full bd-btn-secondary text-xs cursor-pointer"
              >
                Review order
              </button>
            </div>

            <div className="rounded-2xl bd-inset p-4 space-y-2">
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bd-badge-amber">
                Sold out
              </span>
              <p className="font-display font-bold text-sm">Hazelnut Charcoal Latte</p>
              <p className="text-xs bd-text-muted">
                Switched off at Santa Rosa by Rica S. 10 min ago.
              </p>
              <button
                type="button"
                onClick={() => setAdminScreen('menu')}
                className="px-4 py-1.5 rounded-full bd-btn-secondary text-xs cursor-pointer"
              >
                Manage stock
              </button>
            </div>

            <div className="rounded-2xl bd-inset p-4 space-y-2">
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bd-badge-emerald">
                Pending
              </span>
              <p className="font-display font-bold text-sm">New staff account</p>
              <p className="text-xs bd-text-muted">
                Kim Dela Cruz needs a role and a branch.
              </p>
              <button
                type="button"
                onClick={() => setAdminScreen('staff')}
                className="px-4 py-1.5 rounded-full bd-btn-secondary text-xs cursor-pointer"
              >
                Assign role
              </button>
            </div>
          </div>

          <div className="rounded-[20px] bd-card p-5 space-y-3">
            <div>
              <h2 className="font-display text-lg font-extrabold">Admin-only actions</h2>
              <p className="text-xs bd-text-muted mt-0.5">
                Changes apply to every branch and ask you to confirm.
              </p>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setAdminScreen('menu')}
                className="w-full py-2.5 rounded-full bd-btn-secondary text-xs sm:text-sm cursor-pointer"
              >
                Edit menu prices
              </button>
              <button
                type="button"
                onClick={() => setAdminScreen('staff')}
                className="w-full py-2.5 rounded-full bd-btn-secondary text-xs sm:text-sm cursor-pointer"
              >
                Manage roles &amp; permissions
              </button>
              <button
                type="button"
                onClick={() => setAdminScreen('points')}
                className="w-full py-2.5 rounded-full bd-btn-secondary text-xs sm:text-sm cursor-pointer"
              >
                Adjust Big D. Points
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// A2 / Am2: ADMIN ORDERS & REFUND QUEUE
// ============================================================================
export const AdminOrdersView: React.FC<{ searchQuery: string }> = ({ searchQuery }) => {
  const {
    orders,
    menuItems,
    updateOrderStatus,
    resolveRefundRequest,
    createWalkInOrder,
  } = useStore();

  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [itemChoice, setItemChoice] = useState(menuItems[0]?.id || 'dmt-okinawa');

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (q && !`${o.id} ${o.customerName} ${o.branchName}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [orders, statusFilter, searchQuery]);

  const flaggedOrder: Order | undefined =
    orders.find((o) => o.status === 'flagged') || orders[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-black">Orders</h1>
          <p className="text-sm bd-text-muted mt-1">
            All 3 branches · 71 orders today · live
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setStatusFilter('flagged')}
            className="px-4 py-2.5 rounded-full bd-btn-secondary text-xs sm:text-sm cursor-pointer"
          >
            Refund queue ({orders.filter((o) => o.status === 'flagged').length})
          </button>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bd-btn-primary text-xs sm:text-sm cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Create order</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            OPEN ORDERS
          </p>
          <p className="font-display text-3xl font-black">18</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-inset">
            +3 vs last hour
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            AVG. PREP TIME
          </p>
          <p className="font-display text-3xl font-black font-mono-num">07:42</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-emerald">
            35s faster than target
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            LATE ORDERS
          </p>
          <p className="font-display text-3xl font-black">3</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-rose">
            Over 8:00 prep target
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            REFUND REQUESTS
          </p>
          <p className="font-display text-3xl font-black">
            {Math.max(1, orders.filter((o) => o.status === 'flagged').length)}
          </p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-amber">
            Needs your review
          </span>
        </div>
      </div>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: `All ${orders.length}` },
            { id: 'pending', label: 'New' },
            { id: 'preparing', label: 'Preparing' },
            { id: 'ready', label: 'Ready' },
            { id: 'flagged', label: 'Refund / Flagged' },
            { id: 'completed', label: 'Completed' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusFilter(tab.id)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm cursor-pointer ${
              statusFilter === tab.id ? 'bd-pill-active' : 'bd-pill'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Desktop Live Orders Table */}
      <div className="hidden md:block rounded-[20px] bd-card overflow-hidden">
        <div className="px-5 py-4 flex items-center justify-between border-b bd-divider">
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-lg font-extrabold">Live orders</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bd-badge-emerald">
              ● Live
            </span>
          </div>
          <span className="text-xs bd-text-muted">Auto-refresh every 10s</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-[11px] uppercase tracking-wider bd-text-muted border-b bd-divider">
              <tr>
                <th className="py-3 pl-5">Order</th>
                <th className="py-3">Customer</th>
                <th className="py-3">Branch</th>
                <th className="py-3">Type</th>
                <th className="py-3">Pay</th>
                <th className="py-3">Total</th>
                <th className="py-3">Status</th>
                <th className="py-3 pr-5">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y bd-divider">
              {filteredOrders.map((ord) => {
                const badge = orderStatusBadge(ord.status);
                return (
                  <tr key={ord.id}>
                    <td className="py-3.5 pl-5 font-mono-num font-bold">{ord.id}</td>
                    <td className="py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-full bg-amber-400/20 text-amber-500 text-[11px] font-bold flex items-center justify-center">
                          {ord.customerInitials || ord.customerName.slice(0, 2).toUpperCase()}
                        </span>
                        <span className="font-semibold">{ord.customerName}</span>
                      </div>
                    </td>
                    <td className="py-3.5">{ord.branchName.replace(' Hub', '')}</td>
                    <td className="py-3.5">
                      {ord.fulfillmentType === 'delivery' ? 'Delivery' : 'Pick up'}
                    </td>
                    <td className="py-3.5 uppercase text-xs font-mono-num">
                      {ord.paymentMethod}
                    </td>
                    <td className="py-3.5 font-mono-num font-bold">₱{ord.total}</td>
                    <td className="py-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </td>
                    <td className="py-3.5 pr-5">
                      {ord.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(ord.id, 'preparing')}
                          className="text-xs font-bold text-amber-500 hover:underline cursor-pointer"
                        >
                          Start prep
                        </button>
                      )}
                      {ord.status === 'preparing' && (
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(ord.id, 'ready')}
                          className="text-xs font-bold text-emerald-500 hover:underline cursor-pointer"
                        >
                          Mark ready
                        </button>
                      )}
                      {ord.status === 'ready' && (
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(ord.id, 'completed')}
                          className="text-xs font-bold text-amber-500 hover:underline cursor-pointer"
                        >
                          Complete
                        </button>
                      )}
                      {ord.status === 'flagged' && (
                        <button
                          type="button"
                          onClick={() => resolveRefundRequest(ord.id, true)}
                          className="text-xs font-bold text-rose-500 hover:underline cursor-pointer"
                        >
                          Approve refund
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Orders Queue Cards (`Am2`) */}
      <div className="md:hidden space-y-3.5">
        {filteredOrders.map((ord) => {
          const badge = orderStatusBadge(ord.status);
          const nextStatus: OrderStatus =
            ord.status === 'pending'
              ? 'preparing'
              : ord.status === 'preparing'
              ? 'ready'
              : 'completed';
          return (
            <div key={ord.id} className="rounded-[20px] bd-card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="font-display font-bold text-base">
                  {ord.id} · {ord.fulfillmentType === 'delivery' ? 'Delivery' : 'Pick up'}
                </p>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${badge.cls}`}>
                  {badge.label}
                </span>
              </div>
              <p className="text-xs bd-text-muted">
                {ord.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
              </p>
              <button
                type="button"
                onClick={() => updateOrderStatus(ord.id, nextStatus)}
                className="w-full py-2.5 rounded-full bd-btn-secondary text-xs font-bold cursor-pointer"
              >
                Update
              </button>
            </div>
          );
        })}
      </div>

      {/* Bottom 3-Column Operations Grid (`A2`) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* Col 1: Order Refund Inspector */}
        {flaggedOrder && (
          <div className="rounded-[20px] bd-card p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display font-extrabold text-base">
                  {flaggedOrder.id} · {flaggedOrder.branchName.replace(' Hub', '')}
                </h3>
                <p className="text-xs bd-text-muted">
                  {flaggedOrder.customerName} · Delivery · {flaggedOrder.paymentMethod.toUpperCase()}
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bd-badge-amber">
                Refund request
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <p className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="bd-text-muted">10:24</span> <span>Order placed</span>
              </p>
              <p className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="bd-text-muted">10:27</span> <span>Preparing started</span>
              </p>
              <p className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="bd-text-muted">10:58</span> <span>Delivered to customer</span>
              </p>
              <p className="flex items-center gap-2 text-rose-500 font-semibold">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                <span>11:02</span> <span>Refund requested: wrong drink size</span>
              </p>
            </div>

            <div className="pt-3 border-t bd-divider space-y-1.5 text-xs">
              {flaggedOrder.items.map((it) => (
                <div key={it.cartItemId} className="flex justify-between">
                  <span>
                    {it.quantity} × {it.name}
                  </span>
                  <span className="font-mono-num">₱{it.unitPrice * it.quantity}</span>
                </div>
              ))}
              <div className="flex justify-between text-rose-500 font-bold pt-1">
                <span>Refund requested</span>
                <span className="font-mono-num">−₱{flaggedOrder.refundAmount || 150}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => resolveRefundRequest(flaggedOrder.id, true)}
                className="px-4 py-2 rounded-full bd-btn-primary text-xs cursor-pointer"
              >
                Approve refund
              </button>
              <button
                type="button"
                onClick={() => resolveRefundRequest(flaggedOrder.id, false)}
                className="px-4 py-2 rounded-full bd-btn-secondary text-xs cursor-pointer"
              >
                Decline
              </button>
            </div>
          </div>
        )}

        {/* Col 2: Prep Time by Branch */}
        <div className="rounded-[20px] bd-card p-5 space-y-4">
          <div>
            <h3 className="font-display font-extrabold text-base">Prep time by branch</h3>
            <p className="text-xs bd-text-muted">Target 08:00 · today</p>
          </div>

          <div className="space-y-3 text-xs">
            {[
              { name: 'Santa Rosa', time: '06:50', pct: 68, over: false },
              { name: 'Katapatan', time: '08:40', pct: 90, over: true },
              { name: 'Uno Cabuyao', time: '07:10', pct: 70, over: false },
              { name: 'Taguig', time: '07:20', pct: 74, over: false },
            ].map((b) => (
              <div key={b.name} className="space-y-1">
                <div className="flex justify-between font-semibold">
                  <span>{b.name}</span>
                  <span className={`font-mono-num ${b.over ? 'text-rose-500' : ''}`}>
                    {b.time}
                  </span>
                </div>
                <div className="h-2 rounded-full bd-inset overflow-hidden">
                  <div
                    style={{ width: `${b.pct}%` }}
                    className={`h-full rounded-full ${
                      b.over ? 'bg-rose-500' : 'bg-emerald-500'
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs bd-text-muted leading-relaxed">
            Katapatan (Always open 24h) is slightly over prep target during rush hours. Consider
            rotating 1 extra barista between Santa Rosa &amp; Katapatan.
          </p>
        </div>

        {/* Col 3: Refund Requests Queue */}
        <div className="rounded-[20px] bd-card p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display font-extrabold text-base">Refund requests</h3>
              <p className="text-xs bd-text-muted">2 waiting</p>
            </div>
            <span className="w-6 h-6 rounded-full bg-rose-500 text-white text-xs font-bold flex items-center justify-center">
              2
            </span>
          </div>

          {[
            {
              id: 'BD-2037',
              who: 'Rhea B.',
              desc: 'Wrong drink size · ₱150 · flagged by Dan P.',
            },
            {
              id: 'BD-2029',
              who: 'Leo A.',
              desc: 'Late delivery · ₱50 · flagged by Mae L.',
            },
          ].map((req) => (
            <div key={req.id} className="rounded-2xl bd-inset p-3.5 space-y-2.5">
              <p className="font-bold text-xs sm:text-sm">
                {req.id} · {req.who}
              </p>
              <p className="text-xs bd-text-muted">{req.desc}</p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => resolveRefundRequest(req.id, true)}
                  className="px-3.5 py-1.5 rounded-full bd-btn-primary text-xs cursor-pointer"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => resolveRefundRequest(req.id, false)}
                  className="px-3.5 py-1.5 rounded-full bd-btn-secondary text-xs cursor-pointer"
                >
                  Decline
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create Order Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setCreateOpen(false)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createWalkInOrder(guestName, itemChoice, 'pickup');
              setGuestName('');
              setCreateOpen(false);
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bd-card p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold">Create Admin Order</h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="p-1.5 rounded-full bd-inset cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <input
              type="text"
              required
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Customer name"
              className="w-full bd-input rounded-xl px-4 py-2.5 text-sm"
            />

            <select
              value={itemChoice}
              onChange={(e) => setItemChoice(e.target.value)}
              className="w-full bd-input rounded-xl px-4 py-2.5 text-sm"
            >
              {menuItems.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} (₱{m.sizes[0]?.price})
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="w-full py-3 rounded-full bd-btn-primary text-sm cursor-pointer"
            >
              Create order
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// A3 / Am3: ADMIN MENU & PRICES
// ============================================================================
export const AdminMenuPricesView: React.FC<{ searchQuery: string }> = ({ searchQuery }) => {
  const {
    menuItems,
    soldOutItemIds,
    branchSoldOutMap,
    toggleItemSoldOut,
    toggleBranchItemStock,
    updateMenuItemPrice,
    addNewMenuItem,
    setAdminScreen,
    pushToast,
  } = useStore();

  const [catFilter, setCatFilter] = useState<'all' | CategoryId>('all');
  const [localSearch, setLocalSearch] = useState('');
  const [editingId, setEditingId] = useState<string>('dmt-okinawa');
  const [pendingBannerVisible, setPendingBannerVisible] = useState(true);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('95');
  const [newItemCat, setNewItemCat] = useState<CategoryId>('classic-milk-tea');

  const editingItem = menuItems.find((m) => m.id === editingId) || menuItems[0];
  const [draftPrice, setDraftPrice] = useState<string>(String(editingItem.sizes[0]?.price || 80));
  const [draftDesc, setDraftDesc] = useState<string>(editingItem.description);

  const selectItemToEdit = (id: string) => {
    const found = menuItems.find((m) => m.id === id);
    if (!found) return;
    setEditingId(id);
    setDraftPrice(String(found.sizes[0]?.price || 80));
    setDraftDesc(found.description);
  };

  const filteredItems = useMemo(() => {
    const q = (searchQuery || localSearch).trim().toLowerCase();
    return menuItems.filter((m) => {
      if (catFilter !== 'all' && m.category !== catFilter) return false;
      if (q && !`${m.name} ${m.description}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [menuItems, catFilter, searchQuery, localSearch]);

  const costEstimate = Math.round((Number(draftPrice) || 80) * 0.36);
  const marginPct = Math.max(
    15,
    Math.min(85, Math.round((((Number(draftPrice) || 80) - costEstimate) / (Number(draftPrice) || 80)) * 100))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-black">Menu &amp; prices</h1>
          <p className="text-sm bd-text-muted mt-1">
            {menuItems.length} items · {CATEGORIES.length} categories · prices apply to every branch
            unless overridden
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => pushToast({ title: 'Bulk Price Mode Ready', tone: 'amber' })}
            className="hidden sm:inline-flex px-4 py-2.5 rounded-full bd-btn-secondary text-xs sm:text-sm cursor-pointer"
          >
            Bulk price update
          </button>
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bd-btn-primary text-xs sm:text-sm cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add item</span>
          </button>
        </div>
      </div>

      {/* Mobile Search Row (`Am3`) */}
      <div className="md:hidden relative">
        <Search className="w-4 h-4 bd-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          placeholder="Search menu items"
          className="w-full bd-input rounded-full pl-9 pr-4 py-2.5 text-sm"
        />
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            ACTIVE ITEMS
          </p>
          <p className="font-display text-3xl font-black">
            {menuItems.length - soldOutItemIds.length}
          </p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-inset">
            Live on Customer Menu
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            SOLD OUT NOW
          </p>
          <p className="font-display text-3xl font-black">{soldOutItemIds.length}</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-rose">
            Across 3 branches
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            AVG. MARGIN
          </p>
          <p className="font-display text-3xl font-black">64%</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-emerald">
            +2.4 pts this month
          </span>
        </div>

        <div className="rounded-[20px] bd-card p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
            PRICE CHANGES (30D)
          </p>
          <p className="font-display text-3xl font-black">7</p>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-amber">
            Last: today 9:12 AM
          </span>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setCatFilter('all')}
          className={`shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm cursor-pointer ${
            catFilter === 'all' ? 'bd-pill-active' : 'bd-pill'
          }`}
        >
          All {menuItems.length}
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCatFilter(c.id)}
            className={`shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm cursor-pointer ${
              catFilter === c.id ? 'bd-pill-active' : 'bd-pill'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Approval Banner (`Am3`: 2 price changes waiting) */}
      {pendingBannerVisible && (
        <div className="rounded-[20px] bd-card !border-amber-400/45 p-5 space-y-3.5">
          <div>
            <h3 className="font-display font-extrabold text-base">2 price changes waiting</h3>
            <p className="text-xs bd-text-muted">Review before they go live</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-xl bd-inset p-3.5 flex items-center justify-between gap-2">
              <div>
                <p className="font-bold text-sm">Caramel Macchiato · Iced 16 oz</p>
                <p className="text-xs bd-text-muted">Katapatan · requested by Lia Mendoza</p>
              </div>
              <span className="font-mono-num font-bold text-amber-500 text-sm">₱100 → ₱105</span>
            </div>
            <div className="rounded-xl bd-inset p-3.5 flex items-center justify-between gap-2">
              <div>
                <p className="font-bold text-sm">Okinawa Deluxe · Daks 22 oz</p>
                <p className="text-xs bd-text-muted">All branches · requested by Lia Mendoza</p>
              </div>
              <span className="font-mono-num font-bold text-amber-500 text-sm">₱100 → ₱105</span>
            </div>
          </div>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => {
                setPendingBannerVisible(false);
                pushToast({ title: 'Approved Both Price Updates', tone: 'emerald' });
              }}
              className="px-5 py-2 rounded-full bd-btn-primary text-xs sm:text-sm cursor-pointer"
            >
              Approve both
            </button>
            <button
              type="button"
              onClick={() => setPendingBannerVisible(false)}
              className="px-5 py-2 rounded-full bd-btn-secondary text-xs sm:text-sm cursor-pointer"
            >
              Discard
            </button>
          </div>
        </div>
      )}

      {/* Desktop Items Per-Branch Toggle Table (`A3`) */}
      <div className="hidden md:block rounded-[20px] bd-card overflow-hidden">
        <div className="px-5 py-4 flex items-center justify-between border-b bd-divider">
          <h2 className="font-display text-lg font-extrabold">Items</h2>
          <span className="text-xs bd-text-muted">
            Toggle availability per branch. Changes go live instantly.
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-[11px] uppercase tracking-wider bd-text-muted border-b bd-divider">
              <tr>
                <th className="py-3 pl-5">Item</th>
                <th className="py-3">Category</th>
                <th className="py-3">Price</th>
                <th className="py-3">Cost</th>
                <th className="py-3">Margin</th>
                <th className="py-3">Santa Rosa</th>
                <th className="py-3">Katapatan</th>
                <th className="py-3">Uno Cabuyao</th>
                <th className="py-3">Taguig</th>
                <th className="py-3">Status</th>
                <th className="py-3 pr-5" />
              </tr>
            </thead>
            <tbody className="divide-y bd-divider">
              {filteredItems.slice(0, 12).map((item) => {
                const baseP = item.sizes[0]?.price || 80;
                const cost = Math.round(baseP * 0.36);
                const marg = Math.round(((baseP - cost) / baseP) * 100);
                const catName = CATEGORIES.find((c) => c.id === item.category)?.name;
                const globalOff = soldOutItemIds.includes(item.id);
                const srOff = globalOff || (branchSoldOutMap.santarosa || []).includes(item.id);
                const katOff = globalOff || (branchSoldOutMap.katapatan || []).includes(item.id);
                const unoOff = globalOff || (branchSoldOutMap.unocabuyao || []).includes(item.id);
                const tagOff = globalOff || (branchSoldOutMap.taguig || []).includes(item.id);

                return (
                  <tr key={item.id}>
                    <td className="py-3 pl-5">
                      <div className="flex items-center gap-3">
                        {item.visual.imageUrl ? (
                          <img
                            src={assetUrl(item.visual.imageUrl)}
                            alt={item.name}
                            className="w-9 h-9 rounded-lg object-contain shrink-0 bd-inset p-0.5"
                            style={{ filter: 'drop-shadow(0 3px 4px rgba(0,0,0,0.3))' }}
                          />
                        ) : (
                          <span
                            className="w-7 h-7 rounded-lg shrink-0"
                            style={{ backgroundColor: item.visual.primary }}
                          />
                        )}
                        <div>
                          <p className="font-bold">{item.name}</p>
                          <p className="text-xs bd-text-muted">
                            {item.sizes.map((s) => s.label).join(' · ')}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 text-xs bd-text-muted">{catName}</td>
                    <td className="py-3 font-mono-num font-bold">₱{baseP}</td>
                    <td className="py-3 font-mono-num bd-text-muted">₱{cost}</td>
                    <td className="py-3 font-mono-num font-semibold">{marg}%</td>
                    {(['santarosa', 'katapatan', 'unocabuyao', 'taguig'] as const).map(
                      (brId, idx) => {
                        const isOff =
                          idx === 0 ? srOff : idx === 1 ? katOff : idx === 2 ? unoOff : tagOff;
                      return (
                        <td key={brId} className="py-3">
                          <button
                            type="button"
                            onClick={() => toggleBranchItemStock(brId, item.id)}
                            className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                              !isOff ? 'bg-emerald-600' : 'bg-zinc-600/50'
                            }`}
                          >
                            <span
                              className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                                !isOff ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </td>
                      );
                    })}
                    <td className="py-3">
                      <button
                        type="button"
                        onClick={() => toggleItemSoldOut(item.id)}
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold cursor-pointer ${
                          globalOff ? 'bd-badge-rose' : 'bd-badge-emerald'
                        }`}
                      >
                        {globalOff ? 'Sold out' : 'Active'}
                      </button>
                    </td>
                    <td className="py-3 pr-5 text-right">
                      <button
                        type="button"
                        onClick={() => selectItemToEdit(item.id)}
                        className="text-xs font-bold text-amber-500 hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Item Cards (`Am3`) */}
      <div className="md:hidden space-y-3.5">
        {filteredItems.slice(0, 9).map((item) => {
          const isOff = soldOutItemIds.includes(item.id);
          return (
            <div key={item.id} className="rounded-[20px] bd-card p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className="w-10 h-10 rounded-xl text-white font-bold text-xs flex items-center justify-center shrink-0"
                    style={{ backgroundColor: item.visual.primary }}
                  >
                    {item.name.slice(0, 2).toUpperCase()}
                  </span>
                  <div>
                    <h3 className="font-display font-bold text-sm">{item.name}</h3>
                    <p className="text-xs bd-text-muted">
                      {item.sizes.map((s) => `${s.label} ₱${s.price}`).join(' · ')}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleItemSoldOut(item.id)}
                  className={`w-11 h-6 rounded-full p-0.5 cursor-pointer ${
                    !isOff ? 'bg-emerald-600' : 'bg-zinc-600/50'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                      !isOff ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 text-[11px]">
                <span className={`px-2 py-0.5 rounded-full ${isOff ? 'bd-badge-rose' : 'bd-badge-emerald'}`}>
                  Santa Rosa · {isOff ? 'Off' : 'On'}
                </span>
                <span className="px-2 py-0.5 rounded-full bd-badge-emerald">Katapatan · On</span>
                <span className="px-2 py-0.5 rounded-full bd-badge-emerald">Uno Cabuyao · On</span>
                <span className="px-2 py-0.5 rounded-full bd-badge-emerald">Taguig · On</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => selectItemToEdit(item.id)}
                  className="py-2 rounded-full bd-btn-secondary text-xs cursor-pointer"
                >
                  Edit price
                </button>
                <button
                  type="button"
                  onClick={() => toggleItemSoldOut(item.id)}
                  className="py-2 rounded-full bd-btn-secondary text-xs cursor-pointer"
                >
                  Stock &amp; branches
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom 3-Column Live Item Editor, Price History & Promos (`A3`) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-6 rounded-[20px] bd-card p-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-extrabold">
                Edit: {editingItem.name}
              </h3>
              <p className="text-xs bd-text-muted">Changes are drafted until you confirm</p>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bd-badge-amber">
              Draft
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase bd-text-muted block">PRICE</label>
              <input
                type="number"
                value={draftPrice}
                onChange={(e) => setDraftPrice(e.target.value)}
                className="w-full bd-input rounded-xl px-3 py-2 text-sm font-mono-num font-bold text-amber-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase bd-text-muted block">COST</label>
              <div className="bd-inset rounded-xl px-3 py-2 text-sm font-mono-num">
                ₱{costEstimate}
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase bd-text-muted block">MARGIN</label>
              <div className="bd-inset rounded-xl px-3 py-2 text-sm font-mono-num font-bold">
                {marginPct}%
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase bd-text-muted block">
              DESCRIPTION
            </label>
            <input
              type="text"
              value={draftDesc}
              onChange={(e) => setDraftDesc(e.target.value)}
              className="w-full bd-input rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="rounded-xl p-3.5 text-xs bd-badge-rose">
            This price change goes live in 3 Big D. branches immediately and logs to the immutable
            Audit log.
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() =>
                updateMenuItemPrice(editingItem.id, Number(draftPrice) || 80, draftDesc)
              }
              className="px-5 py-2.5 rounded-full bd-btn-primary text-xs sm:text-sm cursor-pointer"
            >
              Save price change
            </button>
            <button
              type="button"
              onClick={() => selectItemToEdit(editingItem.id)}
              className="px-5 py-2.5 rounded-full bd-btn-secondary text-xs sm:text-sm cursor-pointer"
            >
              Discard
            </button>
          </div>
        </div>

        {/* Price History */}
        <div className="lg:col-span-3 rounded-[20px] bd-card p-5 space-y-3.5">
          <div>
            <h3 className="font-display font-extrabold text-base">Price history</h3>
            <p className="text-xs bd-text-muted">{editingItem.name}</p>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between">
              <div>
                <p className="font-bold">Today 9:12 AM</p>
                <p className="bd-text-muted">Draft by Lia M.</p>
              </div>
              <span className="font-mono-num font-bold text-amber-500">
                ₱{editingItem.sizes[0]?.price} → ₱{draftPrice}
              </span>
            </div>
            <div className="flex justify-between">
              <div>
                <p className="font-bold">Sep 02, 2026</p>
                <p className="bd-text-muted">Lia M.</p>
              </div>
              <span className="font-mono-num font-bold text-emerald-500">₱75 → ₱80</span>
            </div>
            <div className="flex justify-between">
              <div>
                <p className="font-bold">Jun 14, 2026</p>
                <p className="bd-text-muted">Marco V.</p>
              </div>
              <span className="font-mono-num font-bold text-emerald-500">₱70 → ₱75</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAdminScreen('audit')}
            className="text-xs font-bold text-amber-500 hover:underline cursor-pointer"
          >
            View all in Audit log →
          </button>
        </div>

        {/* Linked Promos & Add-ons */}
        <div className="lg:col-span-3 rounded-[20px] bd-card p-5 space-y-3.5">
          <div>
            <h3 className="font-display font-extrabold text-base">Promos &amp; add-ons</h3>
            <p className="text-xs bd-text-muted">Linked to this item</p>
          </div>

          <div className="space-y-2.5 text-xs">
            {[
              { label: 'Barkada bundle −10%', on: true },
              { label: 'Happy hour drinks', on: false },
              { label: 'Pearl add-on +₱20', on: true },
              { label: 'Cream Cheese crown +₱25', on: true },
              { label: 'Espresso Shot +₱30', on: true },
            ].map((p) => (
              <div key={p.label} className="flex items-center justify-between gap-2">
                <span className="font-medium">{p.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    p.on ? 'bd-badge-emerald' : 'bd-inset bd-text-muted'
                  }`}
                >
                  {p.on ? 'On' : 'Off'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Menu Item Modal */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setAddModalOpen(false)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const price = Number(newItemPrice) || 95;
              addNewMenuItem({
                id: `custom-${Date.now()}`,
                name: newItemName.trim(),
                category: newItemCat,
                description: 'House-crafted Big D. specialty creation.',
                sizes: [
                  { id: 'juts-16', label: 'Juts', sublabel: '16 oz', oz: 16, temp: 'Iced', price },
                  { id: 'daks-22', label: 'Daks', sublabel: '22 oz', oz: 22, temp: 'Iced', price: price + 20 },
                ],
                customizationType: 'juts-daks-tea',
                badges: ['Must Try'],
                visual: { primary: '#8c5223', secondary: '#e3b788', foam: '#f7f1e3', hasPearls: true, kind: 'milktea' },
              });
              setNewItemName('');
              setAddModalOpen(false);
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bd-card p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold">Add New Menu Item</h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="p-1.5 rounded-full bd-inset cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <input
              type="text"
              required
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              placeholder="Item name (e.g. Roasted Oolong Cream)"
              className="w-full bd-input rounded-xl px-4 py-2.5 text-sm"
            />

            <select
              value={newItemCat}
              onChange={(e) => setNewItemCat(e.target.value as CategoryId)}
              className="w-full bd-input rounded-xl px-4 py-2.5 text-sm"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <input
              type="number"
              required
              value={newItemPrice}
              onChange={(e) => setNewItemPrice(e.target.value)}
              placeholder="Base Juts price (₱)"
              className="w-full bd-input rounded-xl px-4 py-2.5 text-sm font-mono-num"
            />

            <button
              type="submit"
              className="w-full py-3 rounded-full bd-btn-primary text-sm cursor-pointer"
            >
              Publish to Menu
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// A4 / Am4: ADMIN BRANCHES
// ============================================================================
export const AdminBranchesView: React.FC = () => {
  const {
    branches,
    toggleBranchField,
    updateBranchTargets,
    setAdminScreen,
    pushToast,
  } = useStore();
  const clock = useLiveClock();

  const [managedId, setManagedId] = useState(branches[0]?.id || 'santarosa');
  const managedBranch = branches.find((b) => b.id === managedId) || branches[0];
  const [prepTarget, setPrepTarget] = useState(managedBranch.prepTarget);
  const [radiusKm, setRadiusKm] = useState(String(managedBranch.radiusKm));
  const [showHolidays, setShowHolidays] = useState(false);
  const [holidays, setHolidays] = useState<PublicHoliday[]>([]);

  useEffect(() => {
    let active = true;
    fetchPhilippineHolidays(clock.phtYear).then((list) => {
      if (active) setHolidays(list);
    });
    return () => {
      active = false;
    };
  }, [clock.phtYear]);

  const statusBadgeClass = (status: string) => {
    if (status === 'Closed now') return 'bd-badge-rose';
    if (status === 'Opening Soon') return 'bd-badge-amber';
    return 'bd-badge-emerald';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-black">Branches</h1>
          <p className="text-sm bd-text-muted mt-1">
            4 official branches · Santa Rosa, Uno Cabuyao, Katapatan &amp; Taguig · Live Google Maps
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setAdminScreen('reports')}
            className="hidden sm:inline-flex px-4 py-2.5 rounded-full bd-btn-secondary text-xs sm:text-sm cursor-pointer"
          >
            Compare branches
          </button>
          <button
            type="button"
            onClick={() => pushToast({ title: 'Branch onboarding wizard ready', tone: 'amber' })}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bd-btn-primary text-xs sm:text-sm cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add branch</span>
          </button>
        </div>
      </div>

      {/* 4 Official Branch Cards with Live Google Maps */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {branches.map((b) => (
          <div key={b.id} className="rounded-[20px] bd-card p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <GoogleMapEmbed branch={b} compact heightClass="h-32" />

              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-display text-base font-extrabold leading-snug">{b.name}</h2>
                  <span
                    className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${statusBadgeClass(
                      b.status
                    )}`}
                  >
                    {b.status}
                  </span>
                </div>
                <p className="text-xs bd-text-muted mt-1 line-clamp-2">{b.address}</p>
                <p className="text-xs font-medium mt-1">Hours · {b.hours}</p>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-full bg-amber-400/20 text-amber-500 text-xs font-bold flex items-center justify-center">
                    {b.managerInitials}
                  </span>
                  <div>
                    <p className="text-xs font-bold">{b.managerName}</p>
                    <p className="text-[11px] bd-text-muted">Branch manager</p>
                  </div>
                </div>
                <a
                  href={getGoogleMapsDirectionsUrl(b.lat, b.lng, b.address)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bd-inset text-[11px] font-bold hover:text-amber-400"
                >
                  <Navigation className="w-3 h-3 text-amber-400" />
                  <span>Map</span>
                </a>
              </div>

              <div className="grid grid-cols-2 gap-2.5 rounded-2xl bd-inset p-3.5 text-xs">
                <div>
                  <p className="text-[10px] bd-text-muted uppercase font-bold">SALES TODAY</p>
                  <p className="font-mono-num font-extrabold text-base mt-0.5">
                    ₱{b.salesToday.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] bd-text-muted uppercase font-bold">ORDERS</p>
                  <p className="font-mono-num font-extrabold text-base mt-0.5">{b.ordersToday}</p>
                </div>
                <div>
                  <p className="text-[10px] bd-text-muted uppercase font-bold">ON SHIFT</p>
                  <p className="font-mono-num font-extrabold text-base mt-0.5">
                    {b.onShift} of {b.totalStaff}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] bd-text-muted uppercase font-bold">AVG. PREP</p>
                  <p className="font-mono-num font-extrabold text-base mt-0.5">{b.avgPrep}</p>
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setManagedId(b.id);
                  setPrepTarget(b.prepTarget);
                  setRadiusKm(String(b.radiusKm));
                }}
                className={`flex-1 py-2 rounded-full text-xs cursor-pointer ${
                  managedId === b.id ? 'bd-pill-active' : 'bd-btn-secondary'
                }`}
              >
                Manage
              </button>
              <button
                type="button"
                onClick={() => setAdminScreen('orders')}
                className="flex-1 py-2 rounded-full bd-btn-secondary text-xs cursor-pointer"
              >
                View orders
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Middle Row: 30-day Performance Table + Selected Branch Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 rounded-[20px] bd-card p-5 sm:p-6 space-y-4 overflow-x-auto">
          <h3 className="font-display text-lg font-extrabold">
            Branch performance · last 30 days
          </h3>
          <table className="w-full text-left text-sm">
            <thead className="text-[11px] uppercase bd-text-muted border-b bd-divider">
              <tr>
                <th className="py-2.5">Branch</th>
                <th className="py-2.5">Sales</th>
                <th className="py-2.5">Orders</th>
                <th className="py-2.5">Ticket</th>
                <th className="py-2.5">Prep</th>
                <th className="py-2.5">Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y bd-divider">
              {branches.map((b) => (
                <tr key={b.id}>
                  <td className="py-3 font-bold">{b.shortName}</td>
                  <td className="py-3 font-mono-num font-semibold">{b.sales30d}</td>
                  <td className="py-3 font-mono-num">{b.orders30d}</td>
                  <td className="py-3 font-mono-num">₱{b.avgTicket}</td>
                  <td
                    className={`py-3 font-mono-num ${
                      b.avgPrep > '08:00' ? 'text-rose-500 font-bold' : ''
                    }`}
                  >
                    {b.avgPrep}
                  </td>
                  <td className="py-3 font-mono-num">{b.rating} ★</td>
                </tr>
              ))}
              <tr className="font-extrabold">
                <td className="py-3">All 4 branches</td>
                <td className="py-3 font-mono-num">₱698k</td>
                <td className="py-3 font-mono-num">2,774</td>
                <td className="py-3 font-mono-num">₱252</td>
                <td className="py-3 font-mono-num">07:38</td>
                <td className="py-3 font-mono-num">4.8 ★</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-5 rounded-[20px] bd-card p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-extrabold">
                Settings · {managedBranch.shortName}
              </h3>
              <p className="text-xs bd-text-muted">Applies to this branch only</p>
            </div>
            <a
              href={getGoogleMapsDirectionsUrl(
                managedBranch.lat,
                managedBranch.lng,
                managedBranch.address
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-bold text-amber-500 hover:underline shrink-0"
            >
              <span>Directions</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="space-y-3 text-sm">
            {(
              [
                { key: 'acceptDelivery', label: 'Accept delivery orders' },
                { key: 'acceptPickup', label: 'Accept pick-up orders' },
                { key: 'autoAccept', label: 'Auto-accept new orders' },
                { key: 'pauseOrders', label: 'Pause new orders' },
                { key: 'showInLocator', label: 'Show in store locator' },
              ] as const
            ).map((row) => {
              const active = managedBranch[row.key];
              return (
                <div key={row.key} className="flex items-center justify-between">
                  <span>{row.label}</span>
                  <button
                    type="button"
                    onClick={() => toggleBranchField(managedBranch.id, row.key)}
                    className={`w-11 h-6 rounded-full p-0.5 cursor-pointer ${
                      active ? 'bg-emerald-600' : 'bg-zinc-600/50'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                        active ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="text-[10px] font-bold uppercase bd-text-muted block mb-1">
                PREP TARGET
              </label>
              <input
                type="text"
                value={prepTarget}
                onChange={(e) => setPrepTarget(e.target.value)}
                className="w-full bd-input rounded-xl px-3 py-2 text-sm font-mono-num"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase bd-text-muted block mb-1">
                RADIUS (KM)
              </label>
              <input
                type="number"
                value={radiusKm}
                onChange={(e) => setRadiusKm(e.target.value)}
                className="w-full bd-input rounded-xl px-3 py-2 text-sm font-mono-num"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              updateBranchTargets(managedBranch.id, prepTarget, Number(radiusKm) || 5)
            }
            className="w-full py-2.5 rounded-full bd-btn-neutral text-xs sm:text-sm cursor-pointer"
          >
            Save settings
          </button>
        </div>
      </div>

      {/* Bottom Row: Opening & PH Holiday Hours + Delivery Zones */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-[20px] bd-card p-5 sm:p-6 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-extrabold">
                {showHolidays ? `PH Holidays (${clock.phtYear})` : 'Opening hours'}
              </h3>
              <p className="text-xs bd-text-muted">
                {showHolidays
                  ? 'Synced from Nager.Date Public Holiday API'
                  : `${managedBranch.name} · ${clock.formattedShortTime} PHT`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowHolidays((v) => !v)}
              className={`px-3 py-1 rounded-full text-xs cursor-pointer ${
                showHolidays ? 'bd-pill-active' : 'bd-pill'
              }`}
            >
              {showHolidays ? 'Regular hours' : 'Holiday hours'}
            </button>
          </div>

          {showHolidays ? (
            <div className="space-y-2 text-xs sm:text-sm max-h-48 overflow-y-auto pr-1">
              {holidays.slice(0, 8).map((h) => (
                <div
                  key={`${h.date}-${h.name}`}
                  className="flex items-center justify-between gap-2 py-1 border-b bd-divider last:border-0"
                >
                  <div>
                    <p className="font-bold">{h.localName}</p>
                    <p className="text-xs bd-text-muted">{h.date}</p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-amber shrink-0">
                    Holiday schedule
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2.5 text-sm">
              {[
                {
                  day: 'Monday – Thursday',
                  hrs:
                    managedBranch.status === 'Always open'
                      ? 'Open 24 Hours'
                      : managedBranch.hours,
                },
                {
                  day: 'Friday',
                  hrs:
                    managedBranch.status === 'Always open'
                      ? 'Open 24 Hours'
                      : '9:00 AM – 11:00 PM',
                },
                {
                  day: 'Saturday',
                  hrs:
                    managedBranch.status === 'Always open'
                      ? 'Open 24 Hours'
                      : '9:00 AM – 11:00 PM',
                },
                {
                  day: 'Sunday',
                  hrs:
                    managedBranch.status === 'Always open'
                      ? 'Open 24 Hours'
                      : '10:00 AM – 10:00 PM',
                },
              ].map((d) => (
                <div key={d.day} className="flex items-center justify-between">
                  <span>
                    <strong>{d.day}</strong> · <span className="bd-text-muted">{d.hrs}</span>
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${statusBadgeClass(
                      managedBranch.status
                    )}`}
                  >
                    {managedBranch.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-[20px] bd-card p-5 sm:p-6 space-y-3.5">
          <div>
            <h3 className="font-display text-lg font-extrabold">Delivery zones</h3>
            <p className="text-xs bd-text-muted">Fees and estimated time across Laguna &amp; Taguig</p>
          </div>

          <div className="space-y-2.5 text-sm">
            {[
              {
                name: 'Zone 1 · San Lorenzo & Malitlit, Santa Rosa',
                sub: '0–3 km · about 15 min',
                fee: 35,
              },
              {
                name: 'Zone 2 · Katapatan & Brgy. Uno, Cabuyao',
                sub: '2–5 km · about 25 min',
                fee: 45,
              },
              {
                name: 'Zone 3 · Calzada Tipas & Vista Mall, Taguig',
                sub: '3–6 km · about 35 min',
                fee: 65,
              },
            ].map((z) => (
              <div
                key={z.name}
                className="rounded-xl bd-inset p-3.5 flex items-center justify-between"
              >
                <div>
                  <p className="font-bold text-xs sm:text-sm">{z.name}</p>
                  <p className="text-xs bd-text-muted">{z.sub}</p>
                </div>
                <span className="font-mono-num font-bold">₱{z.fee}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
