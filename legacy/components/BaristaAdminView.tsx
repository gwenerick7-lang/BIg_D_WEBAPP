import React, { useMemo, useState } from 'react';
import {
  ChefHat,
  SlidersHorizontal,
  BarChart3,
  Clock,
  CheckCircle2,
  XCircle,
  Play,
  BellRing,
  Search,
  RotateCcw,
  Archive,
  TrendingUp,
  ShoppingBag,
  Coins,
  CupSoda,
} from 'lucide-react';
import {
  CATEGORIES,
  DRINK_ADD_ONS,
  FOOD_EXTRAS_ADDONS,
  MENU_ITEMS,
} from '../data/menuData';
import { CategoryId, OrderStatus } from '../types/menu';
import { useStore } from '../context/StoreContext';

type AdminSubTab = 'queue' | 'availability' | 'sales';
type QueueFilter = 'active' | 'pending' | 'preparing' | 'ready' | 'history';

export const BaristaAdminView: React.FC = () => {
  const {
    orders,
    soldOutItemIds,
    soldOutAddOnIds,
    updateOrderStatus,
    toggleItemSoldOut,
    toggleAddOnSoldOut,
    markAllAvailable,
    resetDemoData,
    clearCompletedOrders,
  } = useStore();

  const [subTab, setSubTab] = useState<AdminSubTab>('queue');
  const [queueFilter, setQueueFilter] = useState<QueueFilter>('active');
  const [stockSearch, setStockSearch] = useState('');
  const [stockCat, setStockCat] = useState<CategoryId | 'all' | 'addons'>('all');

  // Counts for queue badges
  const pendingCount = orders.filter((o) => o.status === 'pending').length;
  const preparingCount = orders.filter((o) => o.status === 'preparing').length;
  const readyCount = orders.filter((o) => o.status === 'ready').length;
  const soldOutTotal = soldOutItemIds.length + soldOutAddOnIds.length;

  const filteredQueue = useMemo(() => {
    return orders.filter((o) => {
      if (queueFilter === 'active') {
        return o.status === 'pending' || o.status === 'preparing' || o.status === 'ready';
      }
      if (queueFilter === 'history') {
        return o.status === 'completed' || o.status === 'cancelled';
      }
      return o.status === queueFilter;
    });
  }, [orders, queueFilter]);

  // Sales analytics computed from non-cancelled orders
  const analytics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    const grossRevenue = validOrders.reduce((s, o) => s + o.total, 0);
    const completedCount = orders.filter((o) => o.status === 'completed').length;
    const avgTicket = validOrders.length > 0 ? Math.round(grossRevenue / validOrders.length) : 0;

    let totalUnits = 0;
    let jutsCount = 0;
    let daksCount = 0;

    const itemMap = new Map<string, { name: string; qty: number; rev: number }>();
    const catRevMap = new Map<string, number>();
    const paymentMap: Record<'cash' | 'gcash' | 'maya', number> = {
      cash: 0,
      gcash: 0,
      maya: 0,
    };

    for (const order of validOrders) {
      paymentMap[order.paymentMethod] += order.total;
      for (const it of order.items) {
        totalUnits += it.quantity;
        if (it.selectedSize.oz === 16) jutsCount += it.quantity;
        if (it.selectedSize.oz === 22) daksCount += it.quantity;

        const lineRev = it.unitPrice * it.quantity;
        const prev = itemMap.get(it.menuItemId) || { name: it.name, qty: 0, rev: 0 };
        itemMap.set(it.menuItemId, {
          name: it.name,
          qty: prev.qty + it.quantity,
          rev: prev.rev + lineRev,
        });

        const catMeta = CATEGORIES.find((c) => c.id === it.category);
        const catName = catMeta?.name || it.category;
        catRevMap.set(catName, (catRevMap.get(catName) || 0) + lineRev);
      }
    }

    const topItems = Array.from(itemMap.values())
      .sort((a, b) => b.qty - a.qty || b.rev - a.rev)
      .slice(0, 6);

    const categoryBreakdown = Array.from(catRevMap.entries())
      .map(([name, rev]) => ({ name, rev }))
      .sort((a, b) => b.rev - a.rev);

    return {
      validOrderCount: validOrders.length,
      completedCount,
      grossRevenue,
      avgTicket,
      totalUnits,
      jutsCount,
      daksCount,
      topItems,
      categoryBreakdown,
      paymentMap,
    };
  }, [orders]);

  const elapsedLabel = (iso: string) => {
    const mins = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    return `${Math.floor(mins / 60)}h ${mins % 60}m ago`;
  };

  const statusBadge = (st: OrderStatus) => {
    switch (st) {
      case 'pending':
        return 'bg-amber-400/20 text-amber-300 border-amber-400/40';
      case 'preparing':
        return 'bg-sky-400/20 text-sky-300 border-sky-400/40';
      case 'ready':
        return 'bg-emerald-400/20 text-emerald-300 border-emerald-400/40';
      case 'completed':
        return 'bg-zinc-700/40 text-zinc-300 border-zinc-600';
      case 'cancelled':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
    }
  };

  const filteredStockItems = useMemo(() => {
    const q = stockSearch.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      if (stockCat !== 'all' && stockCat !== 'addons' && item.category !== stockCat) {
        return false;
      }
      if (stockCat === 'addons') return false;
      if (q && !item.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [stockSearch, stockCat]);

  const allAddOns = [...DRINK_ADD_ONS, ...FOOD_EXTRAS_ADDONS];
  const filteredAddOns = useMemo(() => {
    const q = stockSearch.trim().toLowerCase();
    if (stockCat !== 'all' && stockCat !== 'addons') return [];
    return allAddOns.filter((a) => !q || a.name.toLowerCase().includes(q));
  }, [stockSearch, stockCat]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Barista / Admin Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-mono-num font-bold uppercase mb-2">
            <ChefHat className="w-3.5 h-3.5" />
            <span>Staff Operations Console</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-black text-white">
            Barista Queue &amp; Store Manager
          </h1>
          <p className="text-zinc-400 text-sm mt-1">
            Manage incoming drink &amp; meal tickets, toggle 86/sold-out stock live, and track
            today&apos;s cafe sales.
          </p>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 bg-zinc-900 p-1.5 rounded-2xl border border-white/10">
          <button
            onClick={() => setSubTab('queue')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              subTab === 'queue'
                ? 'bg-amber-400 text-zinc-950'
                : 'text-zinc-300 hover:text-white'
            }`}
          >
            <ChefHat className="w-4 h-4" />
            <span>Live Queue</span>
            <span className="px-1.5 py-0.5 rounded-full text-[11px] font-mono-num bg-black/20">
              {pendingCount + preparingCount + readyCount}
            </span>
          </button>

          <button
            onClick={() => setSubTab('availability')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              subTab === 'availability'
                ? 'bg-amber-400 text-zinc-950'
                : 'text-zinc-300 hover:text-white'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Sold-Out / 86</span>
            {soldOutTotal > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[11px] font-mono-num bg-rose-500 text-white">
                {soldOutTotal}
              </span>
            )}
          </button>

          <button
            onClick={() => setSubTab('sales')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              subTab === 'sales'
                ? 'bg-amber-400 text-zinc-950'
                : 'text-zinc-300 hover:text-white'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Sales Summary</span>
          </button>
        </div>
      </div>

      {/* ================================================= */}
      {/* TAB 1: LIVE BARISTA & KITCHEN QUEUE (KDS)         */}
      {/* ================================================= */}
      {subTab === 'queue' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'active', label: `Active (${pendingCount + preparingCount + readyCount})` },
                  { id: 'pending', label: `Pending (${pendingCount})` },
                  { id: 'preparing', label: `Preparing (${preparingCount})` },
                  { id: 'ready', label: `Ready (${readyCount})` },
                  { id: 'history', label: 'Completed / Cancelled' },
                ] as { id: QueueFilter; label: string }[]
              ).map((f) => (
                <button
                  key={f.id}
                  onClick={() => setQueueFilter(f.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                    queueFilter === f.id
                      ? 'bg-white text-zinc-950 border-white'
                      : 'bg-zinc-900 text-zinc-300 border-white/10 hover:border-white/25'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={clearCompletedOrders}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-white/10 cursor-pointer"
              >
                <Archive className="w-3.5 h-3.5" />
                <span>Archive Completed</span>
              </button>
              <button
                onClick={resetDemoData}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 text-amber-300 border border-amber-400/25 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Demo</span>
              </button>
            </div>
          </div>

          {filteredQueue.length === 0 ? (
            <div className="rounded-3xl bg-zinc-900/50 border border-white/10 p-14 text-center">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-3" />
              <h3 className="font-display text-xl font-bold text-white">All caught up!</h3>
              <p className="text-zinc-400 text-sm mt-1">
                No tickets in this queue filter right now. New customer orders appear here
                instantly.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredQueue.map((order) => (
                <div
                  key={order.id}
                  className="rounded-3xl bg-[#15151a] border border-white/12 flex flex-col justify-between overflow-hidden shadow-xl"
                >
                  <div>
                    {/* Ticket Header */}
                    <div className="p-4 sm:p-5 bg-zinc-950/75 border-b border-white/10 flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-num text-xl font-black text-amber-400">
                            {order.id}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${statusBadge(
                              order.status
                            )}`}
                          >
                            {order.status}
                          </span>
                        </div>
                        <p className="font-display font-bold text-white text-base mt-1">
                          {order.customerName}
                        </p>
                        <p className="text-xs text-zinc-400 uppercase font-medium mt-0.5">
                          {order.fulfillmentType}
                          {order.tableNumber ? ` • Table #${order.tableNumber}` : ''}
                          {' • '}
                          <span className="text-amber-300">{order.paymentMethod}</span>
                          {order.paymentRef ? ` (${order.paymentRef})` : ''}
                        </p>
                        {order.deliveryAddress && (
                          <p className="text-xs text-sky-300 mt-1">📍 {order.deliveryAddress}</p>
                        )}
                      </div>

                      <div className="text-right shrink-0">
                        <span className="inline-flex items-center gap-1 text-xs font-mono-num text-zinc-400">
                          <Clock className="w-3 h-3" />
                          {elapsedLabel(order.createdAt)}
                        </span>
                        <p className="font-mono-num font-bold text-base text-white mt-1">
                          ₱{order.total}
                        </p>
                      </div>
                    </div>

                    {/* Barista Build Recipe List */}
                    <div className="p-4 sm:p-5 space-y-3">
                      {order.items.map((item) => (
                        <div
                          key={item.cartItemId}
                          className="rounded-2xl bg-zinc-900/90 border border-white/8 p-3 space-y-1.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-display font-bold text-sm text-white">
                              <span className="font-mono-num text-amber-400 mr-1.5">
                                {item.quantity}×
                              </span>
                              {item.name}
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-white/10 text-white font-mono-num text-[11px] font-bold shrink-0">
                              {item.selectedSize.label}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {item.drinkBase && (
                              <span className="px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 text-[11px] font-semibold">
                                {item.drinkBase}
                              </span>
                            )}
                            {item.sugarLevel && (
                              <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-200 text-[11px] font-mono-num">
                                Sugar: {item.sugarLevel}
                              </span>
                            )}
                            {item.iceLevel && (
                              <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-200 text-[11px]">
                                {item.iceLevel}
                              </span>
                            )}
                            {item.fryFlavor && (
                              <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[11px] font-semibold">
                                Seasoning: {item.fryFlavor}
                              </span>
                            )}
                            {item.sauceChoice && (
                              <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[11px] font-semibold">
                                {item.sauceChoice}
                              </span>
                            )}
                            {item.addOns.map((a) => (
                              <span
                                key={a.id}
                                className="px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[11px] font-bold"
                              >
                                +{a.name}
                              </span>
                            ))}
                          </div>

                          {item.notes && (
                            <p className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-2.5 py-1">
                              Note: “{item.notes}”
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Ticket Action Footer */}
                  <div className="p-4 border-t border-white/10 bg-zinc-950/60 flex items-center gap-2">
                    {order.status === 'pending' && (
                      <>
                        <button
                          onClick={() => updateOrderStatus(order.id, 'preparing')}
                          className="flex-1 bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Start Preparing</span>
                        </button>
                        <button
                          onClick={() => updateOrderStatus(order.id, 'cancelled')}
                          className="p-2.5 rounded-xl bg-zinc-900 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-300 border border-white/10 cursor-pointer"
                          title="Cancel Ticket"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      </>
                    )}

                    {order.status === 'preparing' && (
                      <button
                        onClick={() => updateOrderStatus(order.id, 'ready')}
                        className="flex-1 bg-emerald-400 hover:bg-emerald-300 text-zinc-950 font-bold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <BellRing className="w-3.5 h-3.5" />
                        <span>Mark Ready for Pickup / Serve</span>
                      </button>
                    )}

                    {order.status === 'ready' && (
                      <button
                        onClick={() => updateOrderStatus(order.id, 'completed')}
                        className="flex-1 bg-white hover:bg-zinc-200 text-zinc-950 font-bold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Complete Hand-off</span>
                      </button>
                    )}

                    {(order.status === 'completed' || order.status === 'cancelled') && (
                      <button
                        onClick={() => updateOrderStatus(order.id, 'preparing')}
                        className="w-full bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-semibold py-2 rounded-xl border border-white/10 cursor-pointer"
                      >
                        Reopen Ticket
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================================================= */}
      {/* TAB 2: SOLD-OUT / 86 AVAILABILITY MANAGER         */}
      {/* ================================================= */}
      {subTab === 'availability' && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-zinc-900/80 border border-white/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-bold text-white text-lg">
                Real-Time Menu Stock Control
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400">
                Currently{' '}
                <strong className="text-amber-400 font-mono-num">{soldOutTotal}</strong> items or
                add-ons marked Sold Out. Changes reflect immediately on the customer menu.
              </p>
            </div>
            {soldOutTotal > 0 && (
              <button
                onClick={markAllAvailable}
                className="shrink-0 bg-emerald-400 hover:bg-emerald-300 text-zinc-950 font-bold text-xs px-4 py-2.5 rounded-full cursor-pointer"
              >
                Restock All Items
              </button>
            )}
          </div>

          {/* Search & Category Filter */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={stockSearch}
                onChange={(e) => setStockSearch(e.target.value)}
                placeholder="Search item or add-on to 86 / restock..."
                className="w-full bg-zinc-900 border border-white/15 rounded-full pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-400"
              />
            </div>

            <select
              value={stockCat}
              onChange={(e) => setStockCat(e.target.value as CategoryId | 'all' | 'addons')}
              className="bg-zinc-900 border border-white/15 rounded-full px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
            >
              <option value="all">All Categories &amp; Add-Ons</option>
              <option value="addons">Add-Ons &amp; Meal Extras Only</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Menu Items Toggle Grid */}
          {filteredStockItems.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Menu Items ({filteredStockItems.length})
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredStockItems.map((item) => {
                  const soldOut = soldOutItemIds.includes(item.id);
                  const catName = CATEGORIES.find((c) => c.id === item.category)?.name;
                  return (
                    <div
                      key={item.id}
                      className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                        soldOut
                          ? 'bg-rose-950/20 border-rose-500/35'
                          : 'bg-[#151519] border-white/10'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-white truncate">{item.name}</p>
                        <p className="text-xs text-zinc-400 truncate">{catName}</p>
                      </div>

                      <button
                        onClick={() => toggleItemSoldOut(item.id)}
                        className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                          soldOut
                            ? 'bg-rose-500 text-white'
                            : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25'
                        }`}
                      >
                        {soldOut ? 'Sold Out' : 'Available'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Add-Ons Toggle Grid */}
          {filteredAddOns.length > 0 && (
            <div className="space-y-3 pt-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Drink Add-Ons &amp; Food Extras ({filteredAddOns.length})
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {filteredAddOns.map((addon) => {
                  const soldOut = soldOutAddOnIds.includes(addon.id);
                  return (
                    <div
                      key={addon.id}
                      className={`p-3.5 rounded-2xl border flex items-center justify-between gap-2 ${
                        soldOut
                          ? 'bg-rose-950/20 border-rose-500/35'
                          : 'bg-[#151519] border-white/10'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-white truncate">{addon.name}</p>
                        <p className="text-xs text-amber-400 font-mono-num">+₱{addon.price}</p>
                      </div>

                      <button
                        onClick={() => toggleAddOnSoldOut(addon.id)}
                        className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                          soldOut
                            ? 'bg-rose-500 text-white'
                            : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        }`}
                      >
                        {soldOut ? 'Sold Out' : 'In Stock'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================================= */}
      {/* TAB 3: DAILY SALES SUMMARY & ANALYTICS            */}
      {/* ================================================= */}
      {subTab === 'sales' && (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-3xl bg-[#15151a] border border-white/12 p-5">
              <div className="flex items-center justify-between text-amber-400 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  Gross Sales
                </span>
                <Coins className="w-5 h-5" />
              </div>
              <p className="font-mono-num text-3xl font-black text-white">
                ₱{analytics.grossRevenue.toLocaleString()}
              </p>
              <p className="text-xs text-zinc-400 mt-1">
                Across {analytics.validOrderCount} active &amp; completed orders
              </p>
            </div>

            <div className="rounded-3xl bg-[#15151a] border border-white/12 p-5">
              <div className="flex items-center justify-between text-emerald-400 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  Avg Ticket Size
                </span>
                <TrendingUp className="w-5 h-5" />
              </div>
              <p className="font-mono-num text-3xl font-black text-white">
                ₱{analytics.avgTicket}
              </p>
              <p className="text-xs text-zinc-400 mt-1">
                {analytics.completedCount} completed hand-offs
              </p>
            </div>

            <div className="rounded-3xl bg-[#15151a] border border-white/12 p-5">
              <div className="flex items-center justify-between text-sky-400 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  Items Sold
                </span>
                <ShoppingBag className="w-5 h-5" />
              </div>
              <p className="font-mono-num text-3xl font-black text-white">
                {analytics.totalUnits}
              </p>
              <p className="text-xs text-zinc-400 mt-1">Total drinks, snacks &amp; meals</p>
            </div>

            <div className="rounded-3xl bg-[#15151a] border border-white/12 p-5">
              <div className="flex items-center justify-between text-amber-300 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  Juts vs Daks Cups
                </span>
                <CupSoda className="w-5 h-5" />
              </div>
              <p className="font-mono-num text-2xl font-black text-white">
                {analytics.jutsCount} Juts • {analytics.daksCount} Daks
              </p>
              <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden mt-2 flex">
                <div
                  className="bg-zinc-300 h-full"
                  style={{
                    width: `${
                      analytics.jutsCount + analytics.daksCount > 0
                        ? Math.round(
                            (analytics.jutsCount /
                              (analytics.jutsCount + analytics.daksCount)) *
                              100
                          )
                        : 50
                    }%`,
                  }}
                />
                <div className="bg-amber-400 h-full flex-1" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Selling Items */}
            <div className="rounded-3xl bg-[#15151a] border border-white/12 p-6 space-y-4">
              <h3 className="font-display text-lg font-extrabold text-white">
                Top Selling Menu Items
              </h3>
              {analytics.topItems.length === 0 ? (
                <p className="text-sm text-zinc-500">No items ordered yet.</p>
              ) : (
                <div className="space-y-3">
                  {analytics.topItems.map((it, idx) => (
                    <div
                      key={it.name}
                      className="flex items-center justify-between p-3 rounded-2xl bg-zinc-900/80 border border-white/8"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-amber-400/20 text-amber-300 font-mono-num text-xs font-bold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <div>
                          <p className="font-semibold text-sm text-white">{it.name}</p>
                          <p className="text-xs text-zinc-400">{it.qty} sold</p>
                        </div>
                      </div>
                      <span className="font-mono-num font-bold text-sm text-amber-400">
                        ₱{it.rev}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Category & Payment Breakdown */}
            <div className="space-y-6">
              <div className="rounded-3xl bg-[#15151a] border border-white/12 p-6 space-y-4">
                <h3 className="font-display text-lg font-extrabold text-white">
                  Revenue by Category
                </h3>
                {analytics.categoryBreakdown.length === 0 ? (
                  <p className="text-sm text-zinc-500">No category data yet.</p>
                ) : (
                  <div className="space-y-3">
                    {analytics.categoryBreakdown.map((cat) => {
                      const pct =
                        analytics.grossRevenue > 0
                          ? Math.min(100, Math.round((cat.rev / analytics.grossRevenue) * 100))
                          : 0;
                      return (
                        <div key={cat.name} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="text-zinc-200 font-semibold">{cat.name}</span>
                            <span className="font-mono-num text-amber-400 font-bold">
                              ₱{cat.rev} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-zinc-900 overflow-hidden">
                            <div
                              className="h-full bg-amber-400 rounded-full"
                              style={{ width: `${Math.max(pct, 4)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="rounded-3xl bg-[#15151a] border border-white/12 p-6 space-y-3">
                <h3 className="font-display text-lg font-extrabold text-white">Payment Mix</h3>
                <div className="grid grid-cols-3 gap-3">
                  {(
                    [
                      { key: 'cash', label: 'Cash' },
                      { key: 'gcash', label: 'GCash' },
                      { key: 'maya', label: 'Maya' },
                    ] as const
                  ).map((pm) => (
                    <div
                      key={pm.key}
                      className="rounded-2xl bg-zinc-900/90 border border-white/8 p-3.5 text-center"
                    >
                      <p className="text-xs text-zinc-400 uppercase font-semibold">{pm.label}</p>
                      <p className="font-mono-num text-lg font-extrabold text-white mt-1">
                        ₱{analytics.paymentMap[pm.key]}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

