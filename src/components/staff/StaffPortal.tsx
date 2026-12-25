import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  ListChecks,
  LogOut,
  Plus,
  ShieldCheck,
  Sparkles,
  ToggleLeft,
  User,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../../data/menuData';
import {
  PublicHoliday,
  buildGoogleCalendarUrl,
  fetchPhilippineHolidays,
  useLiveClock,
} from '../../services/publicApis';
import { FulfillmentType, Order, StaffScreen } from '../../types/menu';
import { useStore } from '../../context/StoreContext';
import { BrandLogo } from '../shared/BrandLogo';
import { FloatingControls } from '../shared/FloatingControls';

function formatPrepTimer(seconds: number): string {
  const neg = seconds < 0;
  const abs = Math.abs(seconds);
  const mm = String(Math.floor(abs / 60)).padStart(2, '0');
  const ss = String(abs % 60).padStart(2, '0');
  return `${neg ? '-' : ''}${mm}:${ss}`;
}

function relativeTimeLabel(iso: string): string {
  const mins = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `${mins} min ago`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m ago`;
}

export const StaffPortal: React.FC = () => {
  const {
    staffScreen,
    setStaffScreen,
    orders,
    branches,
    selectedBranchId,
    setSelectedBranchId,
    menuItems,
    soldOutItemIds,
    toggleItemSoldOut,
    markAllAvailable,
    updateOrderStatus,
    createWalkInOrder,
    flagOrderToAdmin,
    staffClockInTime,
    setPortal,
    logoutToAuth,
    pushToast,
  } = useStore();
  const clock = useLiveClock();

  const [typeFilter, setTypeFilter] = useState<'all' | 'delivery' | 'pickup'>('all');
  const [mobileStatusTab, setMobileStatusTab] = useState<'pending' | 'preparing' | 'ready'>('preparing');
  const [pickupCodeInput, setPickupCodeInput] = useState('BD-2040');
  const [walkInOpen, setWalkInOpen] = useState(false);
  const [walkInName, setWalkInName] = useState('');
  const [walkInItemId, setWalkInItemId] = useState(menuItems[0]?.id || 'dmt-okinawa');
  const [walkInType, setWalkInType] = useState<FulfillmentType>('pickup');

  const [flagModalOpen, setFlagModalOpen] = useState(false);
  const [flagOrderId, setFlagOrderId] = useState('BD-2041');
  const [flagReason, setFlagReason] = useState('Customer requested drink change / refund review');

  // Dynamic Calendar State synced with Asia/Manila Clock + Nager.Date PH Holidays API
  const [viewYear, setViewYear] = useState<number>(() => clock.phtYear);
  const [viewMonth, setViewMonth] = useState<number>(() => clock.phtMonth);
  const [selectedDay, setSelectedDay] = useState<number>(() => clock.phtDay);
  const [phHolidays, setPhHolidays] = useState<PublicHoliday[]>([]);
  const [emergencyDates, setEmergencyDates] = useState<string[]>(() => {
    const m = String(clock.phtMonth + 1).padStart(2, '0');
    return [`${clock.phtYear}-${m}-14`];
  });
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);
  const [leaveReason, setLeaveReason] = useState('');

  useEffect(() => {
    let active = true;
    fetchPhilippineHolidays(viewYear).then((list) => {
      if (active) setPhHolidays(list);
    });
    return () => {
      active = false;
    };
  }, [viewYear]);

  const calendarStats = useMemo(() => {
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay(); // 0=Sun
    const monthLabel = new Intl.DateTimeFormat('en-US', {
      month: 'long',
      year: 'numeric',
    }).format(new Date(viewYear, viewMonth, 1));

    const pad = (n: number) => String(n).padStart(2, '0');
    const monthPrefix = `${viewYear}-${pad(viewMonth + 1)}`;
    const holidayMap = new Map<number, PublicHoliday>();
    phHolidays.forEach((h) => {
      if (h.date.startsWith(monthPrefix)) {
        const d = parseInt(h.date.slice(8, 10), 10);
        if (!Number.isNaN(d)) holidayMap.set(d, h);
      }
    });

    let workingCount = 0;
    let absentCount = 0;
    let emergencyCount = 0;

    for (let d = 1; d <= daysInMonth; d++) {
      const weekday = new Date(viewYear, viewMonth, d).getDay();
      const iso = `${monthPrefix}-${pad(d)}`;
      if (weekday === 0) continue; // Sunday off
      if (emergencyDates.includes(iso)) {
        emergencyCount++;
      } else if (d === 6) {
        absentCount++;
      } else {
        workingCount++;
      }
    }

    return {
      daysInMonth,
      firstWeekday,
      monthLabel,
      monthPrefix,
      holidayMap,
      workingCount,
      absentCount,
      emergencyCount,
    };
  }, [viewYear, viewMonth, phHolidays, emergencyDates]);

  const stepCalendarMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
    setSelectedDay(1);
  };

  const jumpToToday = () => {
    setViewYear(clock.phtYear);
    setViewMonth(clock.phtMonth);
    setSelectedDay(clock.phtDay);
  };

  // Live shift clock ticker on My Account (`04:12:08`)
  const [shiftSeconds, setShiftSeconds] = useState(4 * 3600 + 12 * 60 + 8);
  useEffect(() => {
    const t = setInterval(() => setShiftSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const shiftClockFormatted = useMemo(() => {
    const h = String(Math.floor(shiftSeconds / 3600)).padStart(2, '0');
    const m = String(Math.floor((shiftSeconds % 3600) / 60)).padStart(2, '0');
    const s = String(shiftSeconds % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  }, [shiftSeconds]);

  const activeBranch = branches.find((b) => b.id === selectedBranchId) || branches[0];

  const openOrders = useMemo(() => {
    return orders.filter((o) => {
      if (o.status !== 'pending' && o.status !== 'preparing' && o.status !== 'ready') {
        return false;
      }
      if (typeFilter === 'delivery' && o.fulfillmentType !== 'delivery') return false;
      if (typeFilter === 'pickup' && o.fulfillmentType === 'delivery') return false;
      return true;
    });
  }, [orders, typeFilter]);

  const newCol = openOrders.filter((o) => o.status === 'pending');
  const prepCol = openOrders
    .filter((o) => o.status === 'preparing')
    .sort((a, b) => (a.prepSecondsLeft ?? 0) - (b.prepSecondsLeft ?? 0));
  const readyCol = openOrders.filter((o) => o.status === 'ready');

  const quickToggleItems = useMemo(() => {
    const ids = [
      'dmt-okinawa',
      'mb-strawberry-matcha',
      'rm-pork-tonkatsu',
      'ce-caramel-macchiato',
      'ce-hazelnut-charcoal',
    ];
    return ids
      .map((id) => menuItems.find((m) => m.id === id))
      .filter((m): m is NonNullable<typeof m> => Boolean(m));
  }, [menuItems]);

  const handleCheckCode = (e: React.FormEvent) => {
    e.preventDefault();
    const found = orders.find(
      (o) => o.id.toLowerCase() === pickupCodeInput.trim().toLowerCase()
    );
    if (!found) {
      pushToast({
        title: `Code ${pickupCodeInput} not found`,
        subtitle: 'Verify the BD order code on the customer phone.',
        tone: 'rose',
      });
      return;
    }
    pushToast({
      title: `Verified ${found.id} · ${found.customerName}`,
      subtitle: `Status: ${found.status.toUpperCase()} · ${found.items.length} item(s) · ₱${found.total}`,
      tone: 'emerald',
    });
  };

  const renderOrderCard = (order: Order) => {
    const isDelivery = order.fulfillmentType === 'delivery';
    const isOverdue =
      order.status === 'preparing' && (order.prepSecondsLeft ?? 0) < 0;
    const isPreparedLate =
      order.status === 'ready' && Boolean(order.prepSummary?.startsWith('-'));

    return (
      <div key={order.id} className="rounded-[18px] bd-card p-4 space-y-3">
        {/* Top Row: ID + Type Pill */}
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-lg font-extrabold">{order.id}</span>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
              isDelivery ? 'bd-badge-emerald' : 'bd-badge-amber'
            }`}
          >
            {isDelivery ? 'Delivery' : 'Pick up'}
          </span>
        </div>

        <p className="text-xs bd-text-muted">
          {order.customerName} · {relativeTimeLabel(order.createdAt)}
        </p>

        {/* Prep Timer Bar */}
        {order.status === 'pending' && (
          <div className="px-3 py-2 rounded-xl bd-badge-emerald flex items-center justify-between text-xs font-semibold">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> Prep time
            </span>
            <span className="font-mono-num font-bold text-sm">08:00</span>
          </div>
        )}

        {order.status === 'preparing' && (
          <div
            className={`px-3 py-2 rounded-xl flex items-center justify-between text-xs font-semibold ${
              isOverdue ? 'bd-badge-rose' : 'bd-badge-emerald'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {isOverdue ? 'Over prep time' : 'Prep time left'}
            </span>
            <span className="font-mono-num font-bold text-sm">
              {formatPrepTimer(order.prepSecondsLeft ?? 300)}
            </span>
          </div>
        )}

        {order.status === 'ready' && (
          <div
            className={`px-3 py-2 rounded-xl flex items-center justify-between text-xs font-semibold ${
              isPreparedLate ? 'bd-badge-rose' : 'bd-badge-emerald'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {isPreparedLate ? 'Prepared late' : 'Prepared in'}
            </span>
            <span className="font-mono-num font-bold text-sm">
              {order.prepSummary || '06:40'}
            </span>
          </div>
        )}

        {/* Itemized Recipe List */}
        <div className="space-y-1 text-sm font-medium">
          {order.items.map((it) => (
            <p key={it.cartItemId}>
              {it.quantity} × {it.name} ({it.selectedSize.label})
            </p>
          ))}
        </div>

        {/* Optional Context Note Strip */}
        {order.contextNote && (
          <div className="px-3 py-2 rounded-xl bd-inset text-xs bd-text-muted">
            {order.contextNote}
          </div>
        )}

        {/* Action CTA */}
        {order.status === 'pending' && (
          <button
            type="button"
            onClick={() => updateOrderStatus(order.id, 'preparing')}
            className="w-full py-2.5 rounded-full bd-btn-primary text-xs sm:text-sm cursor-pointer"
          >
            Start preparing
          </button>
        )}

        {order.status === 'preparing' && (
          <button
            type="button"
            onClick={() => updateOrderStatus(order.id, 'ready')}
            className="w-full py-2.5 rounded-full bd-btn-neutral text-xs sm:text-sm cursor-pointer"
          >
            Mark ready
          </button>
        )}

        {order.status === 'ready' && (
          <button
            type="button"
            onClick={() => updateOrderStatus(order.id, 'completed')}
            className="w-full py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm cursor-pointer"
          >
            {isDelivery ? 'Hand to rider' : 'Hand over at counter'}
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bd-canvas">
      {/* Top Staff Header */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-[var(--bd-canvas)]/90 border-b bd-divider">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <BrandLogo compact badge="Staff" onClick={() => setStaffScreen('orders')} />

            {/* Desktop 5-item Navigation */}
            <nav className="hidden md:flex items-center gap-5">
              {(
                [
                  { id: 'orders', label: 'Orders' },
                  { id: 'pickup-codes', label: 'Pick-up codes' },
                  { id: 'availability', label: 'Availability' },
                  { id: 'schedule', label: 'Schedule' },
                  { id: 'account', label: 'My account' },
                ] as { id: StaffScreen; label: string }[]
              ).map((nav) => (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => setStaffScreen(nav.id)}
                  className={`text-sm transition-colors cursor-pointer ${
                    staffScreen === nav.id
                      ? 'font-extrabold text-[var(--bd-text)]'
                      : 'font-medium bd-text-muted hover:text-amber-400'
                  }`}
                >
                  {nav.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <div
              title={`Synced via ${clock.syncedSource}`}
              className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bd-card text-xs font-mono-num"
            >
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-bold">{clock.formattedTime}</span>
              <span className="bd-text-muted">PHT</span>
            </div>

            <span className="hidden lg:inline text-xs bd-text-muted">
              Shift 7:00 AM to 3:00 PM
            </span>

            <button
              type="button"
              onClick={() => setPortal('customer')}
              className="hidden sm:inline-flex px-3 py-1.5 rounded-full bd-card text-xs font-semibold bd-text-muted hover:text-amber-400 cursor-pointer"
            >
              Customer App
            </button>

            <button
              type="button"
              onClick={() => setPortal('admin')}
              title="Switch to Admin Console"
              className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full bd-card text-xs font-semibold bd-text-muted hover:text-amber-400 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Admin</span>
            </button>

            <button
              type="button"
              onClick={() => setStaffScreen('account')}
              title="Rico Santos · Staff Account"
              className="w-9 h-9 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center cursor-pointer"
            >
              RS
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-28 md:pb-16">
        {/* ================================================================ */}
        {/* S1 / S1m: ORDERS KANBAN & MOBILE QUEUE                           */}
        {/* ================================================================ */}
        {staffScreen === 'orders' && (
          <div className="space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl sm:text-4xl font-black">Orders</h1>
                <div className="flex flex-wrap items-center gap-3 mt-2">
                  <select
                    value={selectedBranchId}
                    onChange={(e) => setSelectedBranchId(e.target.value)}
                    className="hidden md:inline-block bd-card rounded-full px-3.5 py-1.5 text-xs font-semibold"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                  <span className="text-xs sm:text-sm bd-text-muted">
                    <span className="md:hidden">{activeBranch.name} · </span>
                    {openOrders.length} open orders · updated just now
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'delivery', label: 'Delivery' },
                    { id: 'pickup', label: 'Pick up' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setTypeFilter(f.id)}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm cursor-pointer ${
                      typeFilter === f.id ? 'bd-pill-active' : 'bd-pill'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setFlagModalOpen(true)}
                  className="hidden md:inline-flex px-4 py-2 rounded-full bd-btn-secondary text-xs sm:text-sm cursor-pointer"
                >
                  Flag to admin
                </button>

                <button
                  type="button"
                  onClick={() => setWalkInOpen(true)}
                  className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bd-btn-primary text-xs sm:text-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>Walk-in order</span>
                </button>
              </div>
            </div>

            {/* Mobile 3-Way Segmented Status Bar (`S1m`) */}
            <div className="md:hidden grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bd-card">
              {(
                [
                  { id: 'pending', label: `New ${newCol.length}`, dot: 'bg-rose-500' },
                  { id: 'preparing', label: `Preparing ${prepCol.length}`, dot: 'bg-amber-400' },
                  { id: 'ready', label: `Ready ${readyCol.length}`, dot: 'bg-emerald-400' },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setMobileStatusTab(st.id)}
                  className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                    mobileStatusTab === st.id ? 'bd-inset shadow-sm' : 'bd-text-muted'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${st.dot}`} />
                  <span>{st.label}</span>
                </button>
              ))}
            </div>

            {/* Mobile Single-Column Filtered List */}
            <div className="md:hidden space-y-3.5">
              {(mobileStatusTab === 'pending'
                ? newCol
                : mobileStatusTab === 'preparing'
                ? prepCol
                : readyCol
              ).map(renderOrderCard)}
            </div>

            {/* Desktop 4-Column Layout: 3 Kanban Columns + Right Utility Sidebar */}
            <div className="hidden md:grid md:grid-cols-12 gap-4 items-start">
              {/* Column 1: New */}
              <div className="md:col-span-3 space-y-3.5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  <h2 className="font-display font-extrabold text-base">New</h2>
                  <span className="px-2 py-0.5 rounded-full text-xs font-mono-num bd-card">
                    {newCol.length}
                  </span>
                </div>
                {newCol.map(renderOrderCard)}
              </div>

              {/* Column 2: Preparing */}
              <div className="md:col-span-3 space-y-3.5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <h2 className="font-display font-extrabold text-base">Preparing</h2>
                  <span className="px-2 py-0.5 rounded-full text-xs font-mono-num bd-card">
                    {prepCol.length}
                  </span>
                </div>
                {prepCol.map(renderOrderCard)}
              </div>

              {/* Column 3: Ready */}
              <div className="md:col-span-3 space-y-3.5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  <h2 className="font-display font-extrabold text-base">Ready</h2>
                  <span className="px-2 py-0.5 rounded-full text-xs font-mono-num bd-card">
                    {readyCol.length}
                  </span>
                </div>
                {readyCol.map(renderOrderCard)}
              </div>

              {/* Column 4: Right Utility Sidebar */}
              <div className="md:col-span-3 space-y-4">
                {/* Card 1: Quick Item Availability */}
                <div className="rounded-[20px] bd-card p-5 space-y-3.5">
                  <div>
                    <h3 className="font-display font-extrabold text-base">Item availability</h3>
                    <p className="text-xs bd-text-muted mt-1">
                      Switch an item off when it sells out. Customers stop seeing it right away.
                    </p>
                  </div>

                  <div className="space-y-3">
                    {quickToggleItems.map((item) => {
                      const isOff = soldOutItemIds.includes(item.id);
                      return (
                        <div key={item.id} className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-semibold truncate">{item.name}</p>
                            {isOff && (
                              <p className="text-[11px] text-rose-500 font-semibold">Sold out</p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleItemSoldOut(item.id)}
                            aria-label={`Toggle ${item.name}`}
                            className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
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
                      );
                    })}
                  </div>
                </div>

                {/* Card 2: Check a Pick-Up Code */}
                <form
                  onSubmit={handleCheckCode}
                  className="rounded-[20px] bd-card p-5 space-y-3"
                >
                  <h3 className="font-display font-extrabold text-base">Check a pick-up code</h3>
                  <input
                    type="text"
                    value={pickupCodeInput}
                    onChange={(e) => setPickupCodeInput(e.target.value)}
                    className="w-full bd-input rounded-xl px-3.5 py-2.5 text-sm font-mono-num"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-full bd-btn-neutral text-xs sm:text-sm cursor-pointer"
                  >
                    Check code
                  </button>
                </form>

                {/* Card 3: Need an Admin? */}
                <div className="rounded-[20px] p-5 space-y-3 bd-badge-rose">
                  <h3 className="font-display font-extrabold text-base">Need an admin?</h3>
                  <p className="text-xs leading-relaxed opacity-90">
                    Refunds, voids and price changes are handled by an admin. Flag the order and
                    keep serving.
                  </p>
                  <button
                    type="button"
                    onClick={() => setFlagModalOpen(true)}
                    className="w-full py-2.5 rounded-full bd-card text-xs sm:text-sm font-bold cursor-pointer"
                  >
                    Flag an order
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* PICK-UP CODES VERIFICATION VIEW                                  */}
        {/* ================================================================ */}
        {staffScreen === 'pickup-codes' && (
          <div className="max-w-3xl space-y-6">
            <div>
              <h1 className="font-display text-3xl font-black">Pick-up codes</h1>
              <p className="text-sm bd-text-muted mt-1">
                Verify customer BD order codes before counter hand-off.
              </p>
            </div>

            <form
              onSubmit={handleCheckCode}
              className="rounded-[20px] bd-card p-6 flex flex-col sm:flex-row gap-3"
            >
              <input
                type="text"
                value={pickupCodeInput}
                onChange={(e) => setPickupCodeInput(e.target.value)}
                placeholder="Enter code e.g. BD-2040"
                className="flex-1 bd-input rounded-xl px-4 py-3 text-base font-mono-num"
              />
              <button
                type="submit"
                className="px-6 py-3 rounded-full bd-btn-primary text-sm cursor-pointer"
              >
                Verify code
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {orders
                .filter((o) => o.fulfillmentType !== 'delivery' && o.status !== 'completed')
                .map(renderOrderCard)}
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* S6m: FULL AVAILABILITY MANAGER                                   */}
        {/* ================================================================ */}
        {staffScreen === 'availability' && (
          <div className="max-w-4xl space-y-6">
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-black">Availability</h1>
              <p className="text-sm bd-text-muted mt-1">
                {activeBranch.name} · {soldOutItemIds.length} items sold out
              </p>
            </div>

            {/* 2-Column KPI Summary */}
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-[20px] bd-card p-5">
                <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
                  AVAILABLE
                </p>
                <p className="font-display text-4xl font-black text-emerald-500 mt-1">
                  {menuItems.length - soldOutItemIds.length}
                </p>
              </div>
              <div className="rounded-[20px] bd-card p-5">
                <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
                  SOLD OUT
                </p>
                <p className="font-display text-4xl font-black text-rose-500 mt-1">
                  {soldOutItemIds.length}
                </p>
              </div>
            </div>

            {/* Category Cards */}
            <div className="space-y-4">
              {CATEGORIES.map((cat) => {
                const catItems = menuItems.filter((m) => m.category === cat.id);
                return (
                  <div key={cat.id} className="rounded-[20px] bd-card p-5 space-y-3.5">
                    <h2 className="font-display text-lg font-extrabold">{cat.name}</h2>
                    <div className="divide-y bd-divider">
                      {catItems.map((item) => {
                        const isOff = soldOutItemIds.includes(item.id);
                        const minP = Math.min(...item.sizes.map((s) => s.price));
                        return (
                          <div
                            key={item.id}
                            className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                          >
                            <div>
                              <p className="font-semibold text-sm sm:text-base">{item.name}</p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-xs bd-text-muted font-mono-num">
                                  ₱{minP}
                                </span>
                                {isOff && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bd-badge-rose">
                                    Sold out
                                  </span>
                                )}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => toggleItemSoldOut(item.id)}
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
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={markAllAvailable}
              className="w-full py-3.5 rounded-full bd-btn-secondary text-sm font-bold cursor-pointer"
            >
              Mark all as available
            </button>
          </div>
        )}

        {/* ================================================================ */}
        {/* S2 / S2m: LIVE SCHEDULE CALENDAR + PH HOLIDAYS API + G-CALENDAR  */}
        {/* ================================================================ */}
        {staffScreen === 'schedule' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl sm:text-4xl font-black">Schedule</h1>
                <p className="text-sm bd-text-muted mt-1">
                  Your shifts for the month · {activeBranch.name} · Full time · Synced PH Calendar
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLeaveModalOpen(true)}
                  className="hidden sm:inline-flex px-4 py-2 rounded-full bd-btn-secondary text-xs sm:text-sm cursor-pointer"
                >
                  File emergency leave
                </button>

                <button
                  type="button"
                  onClick={jumpToToday}
                  className="px-3.5 py-2 rounded-full bd-pill text-xs font-bold text-amber-500 cursor-pointer"
                >
                  Today
                </button>

                <div className="flex items-center gap-1.5 bd-card rounded-full px-2 py-1">
                  <button
                    type="button"
                    onClick={() => stepCalendarMonth(-1)}
                    aria-label="Previous month"
                    className="w-8 h-8 rounded-full flex items-center justify-center bd-text-muted hover:text-amber-500 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="px-2 font-display font-bold text-sm min-w-[132px] text-center">
                    {calendarStats.monthLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepCalendarMonth(1)}
                    aria-label="Next month"
                    className="w-8 h-8 rounded-full flex items-center justify-center bd-text-muted hover:text-amber-500 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Interactive Dynamic Calendar Grid (~72%) */}
              <div className="lg:col-span-8 rounded-[22px] bd-card p-4 sm:p-6 space-y-3">
                <div className="grid grid-cols-7 text-center text-[11px] font-bold uppercase bd-text-muted pb-1">
                  {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((d) => (
                    <span key={d}>
                      <span className="sm:hidden">{d[0]}</span>
                      <span className="hidden sm:inline">{d}</span>
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
                  {[
                    ...Array.from({ length: calendarStats.firstWeekday }, () => null),
                    ...Array.from({ length: calendarStats.daysInMonth }, (_, i) => i + 1),
                  ].map((day, idx) => {
                    if (!day) {
                      return <div key={`empty-${idx}`} className="h-13 sm:h-22" />;
                    }
                    const dateObj = new Date(viewYear, viewMonth, day);
                    const isSun = dateObj.getDay() === 0;
                    const isoDate = `${calendarStats.monthPrefix}-${String(day).padStart(2, '0')}`;
                    const isEmergency = emergencyDates.includes(isoDate);
                    const isAbsent = !isSun && !isEmergency && day === 6;
                    const isToday =
                      viewYear === clock.phtYear &&
                      viewMonth === clock.phtMonth &&
                      day === clock.phtDay;
                    const isSelected = day === selectedDay;
                    const holiday = calendarStats.holidayMap.get(day);

                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => setSelectedDay(day)}
                        className={`h-14 sm:h-22 rounded-xl p-1.5 sm:p-2.5 flex flex-col justify-between text-left border transition-all cursor-pointer ${
                          isSelected
                            ? 'bd-card !border-2 !border-amber-400 shadow-md'
                            : isToday
                            ? 'bd-card !border-[1.5px] !border-emerald-500'
                            : isSun
                            ? 'bd-inset opacity-75'
                            : 'bd-card hover:border-amber-400/40'
                        }`}
                      >
                        <div className="w-full flex items-center justify-between gap-1">
                          <span className="font-mono-num text-xs sm:text-sm font-bold">
                            {day}
                          </span>
                          {isToday ? (
                            <span className="hidden sm:inline text-[10px] font-bold text-emerald-500">
                              Today
                            </span>
                          ) : holiday ? (
                            <span
                              title={holiday.name}
                              className="w-2 h-2 rounded-full bg-amber-400 shrink-0"
                            />
                          ) : null}
                        </div>

                        {holiday && (
                          <p className="hidden md:block text-[9px] font-bold text-amber-500 truncate w-full">
                            {holiday.localName}
                          </p>
                        )}

                        {isSun ? (
                          <span className="hidden sm:inline text-[11px] bd-text-muted">
                            Day off
                          </span>
                        ) : isAbsent ? (
                          <>
                            <span className="sm:hidden w-2 h-2 rounded-full bg-rose-500 mx-auto" />
                            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bd-badge-rose w-fit">
                              ● Absent
                            </span>
                          </>
                        ) : isEmergency ? (
                          <>
                            <span className="sm:hidden w-2 h-2 rounded-full bg-amber-400 mx-auto" />
                            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bd-badge-amber w-fit">
                              ● Emergency
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="sm:hidden w-2 h-2 rounded-full bg-emerald-500 mx-auto" />
                            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bd-badge-emerald w-fit">
                              ● Working
                            </span>
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Mobile Legend Pills (`S2m`) */}
                <div className="sm:hidden flex flex-wrap gap-2 pt-2">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bd-badge-emerald">
                    ● Working · {calendarStats.workingCount}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bd-badge-rose">
                    ● Absent · {calendarStats.absentCount}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bd-badge-amber">
                    ● Emergency · {calendarStats.emergencyCount}
                  </span>
                </div>
              </div>

              {/* Right Sidebar Cards (~28%): Selected Day + Google Calendar + PH Holidays */}
              <div className="lg:col-span-4 space-y-4">
                {(() => {
                  const selDate = new Date(viewYear, viewMonth, selectedDay);
                  const isSun = selDate.getDay() === 0;
                  const selIso = `${calendarStats.monthPrefix}-${String(selectedDay).padStart(
                    2,
                    '0'
                  )}`;
                  const isEmg = emergencyDates.includes(selIso);
                  const selHoliday = calendarStats.holidayMap.get(selectedDay);
                  const selHeading = new Intl.DateTimeFormat('en-US', {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })
                    .format(selDate)
                    .toUpperCase();

                  const gcalUrl = buildGoogleCalendarUrl({
                    title: `Big D. Shift (${activeBranch.shortName})`,
                    year: viewYear,
                    monthIndex: viewMonth,
                    day: selectedDay,
                    startHour: 7,
                    endHour: 15,
                    location: `${activeBranch.name}, ${activeBranch.address}`,
                    details: `Barista & Kitchen Shift at ${activeBranch.name}. Shift hours: 7:00 AM – 3:00 PM PHT.`,
                  });

                  return (
                    <div className="rounded-[20px] bd-card p-5 space-y-3">
                      <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
                        SELECTED · {selHeading}
                      </p>
                      <p className="font-display text-2xl font-black">
                        {isSun ? 'Scheduled Day Off' : isEmg ? 'Emergency Leave' : '7:00 AM – 3:00 PM'}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-bold ${
                            isSun
                              ? 'bd-inset'
                              : isEmg
                              ? 'bd-badge-amber'
                              : 'bd-badge-emerald'
                          }`}
                        >
                          {isSun ? 'Day off' : isEmg ? '● Emergency' : '● Working'}
                        </span>
                        <span className="bd-text-muted">{activeBranch.shortName}</span>
                      </div>

                      {selHoliday && (
                        <div className="rounded-xl p-2.5 bd-badge-amber text-xs flex items-center gap-2">
                          <Sparkles className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            <strong>PH Holiday:</strong> {selHoliday.name} ({selHoliday.localName})
                          </span>
                        </div>
                      )}

                      {!isSun && !isEmg && (
                        <a
                          href={gcalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-2.5 px-4 rounded-full bd-btn-primary text-xs font-extrabold flex items-center justify-center gap-1.5"
                        >
                          <CalendarPlus className="w-3.5 h-3.5" />
                          <span>Add Shift to Google Calendar</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  );
                })()}

                {/* Official Philippine Public Holidays Card (from date.nager.at API) */}
                <div className="rounded-[20px] bd-card p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-extrabold text-base">
                      PH Public Holidays ({viewYear})
                    </h3>
                    <span className="text-[10px] font-mono-num bd-text-muted">Nager.Date API</span>
                  </div>

                  {calendarStats.holidayMap.size === 0 ? (
                    <p className="text-xs bd-text-muted">
                      No statutory Philippine public holidays in {calendarStats.monthLabel}.
                    </p>
                  ) : (
                    <div className="space-y-2 text-xs">
                      {Array.from(calendarStats.holidayMap.entries()).map(([d, h]) => (
                        <button
                          key={h.date}
                          type="button"
                          onClick={() => setSelectedDay(d)}
                          className="w-full text-left rounded-xl bd-inset p-2.5 flex items-center justify-between gap-2 hover:border-amber-400/50 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="font-bold truncate">{h.name}</p>
                            <p className="bd-text-muted truncate">{h.localName}</p>
                          </div>
                          <span className="px-2 py-0.5 rounded-full font-mono-num font-bold bd-badge-amber shrink-0">
                            Day {d}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="hidden sm:block rounded-[20px] bd-card p-5 space-y-3">
                  <h3 className="font-display font-extrabold text-base">This month</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="bd-text-muted">Working days</span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bd-badge-emerald">
                        {calendarStats.workingCount}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="bd-text-muted">Absent</span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bd-badge-rose">
                        {calendarStats.absentCount}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="bd-text-muted">Emergency leave</span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bd-badge-amber">
                        {calendarStats.emergencyCount}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setLeaveModalOpen(true)}
                  className="sm:hidden w-full py-3.5 rounded-full bd-btn-secondary text-sm font-bold cursor-pointer"
                >
                  File emergency leave
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* S3 / S3m: STAFF MY ACCOUNT, HOURS & OVERTIME                     */}
        {/* ================================================================ */}
        {staffScreen === 'account' && (
          <div className="space-y-6">
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-black">My account</h1>
              <p className="text-sm bd-text-muted mt-1">
                Your profile, status and time tracking · {clock.formattedShortDate} ·{' '}
                {clock.formattedTime} PHT
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Profile Card (~32%) */}
              <div className="lg:col-span-4 rounded-[20px] bd-card p-6 space-y-5">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-full bg-emerald-600 text-white font-display font-black text-lg flex items-center justify-center shrink-0">
                    RS
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-extrabold">Rico Santos</h2>
                    <p className="text-xs bd-text-muted">Barista &amp; Kitchen · Counter</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bd-badge-emerald">
                    ● Active · On shift
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bd-badge-amber">
                    Full time
                  </span>
                </div>

                <div className="pt-4 border-t bd-divider space-y-3 text-sm">
                  <div>
                    <p className="text-xs bd-text-muted">Employee ID</p>
                    <p className="font-mono-num font-bold">BD-S-0142</p>
                  </div>
                  <div>
                    <p className="text-xs bd-text-muted">Branch</p>
                    <p className="font-semibold">{activeBranch.name}</p>
                  </div>
                  <div>
                    <p className="text-xs bd-text-muted">Employment</p>
                    <p className="font-semibold">Full time · 40 h per week</p>
                  </div>
                  <div>
                    <p className="text-xs bd-text-muted">Shift</p>
                    <p className="font-semibold">7:00 AM – 3:00 PM</p>
                  </div>
                  <div>
                    <p className="text-xs bd-text-muted">Lives in</p>
                    <p className="font-semibold">Brgy. Malitlit, Santa Rosa, Laguna</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => logoutToAuth('staff')}
                  className="w-full py-3 rounded-full bd-btn-secondary text-sm font-bold text-rose-500 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign out / Time Out</span>
                </button>
              </div>

              {/* Right Time & Overtime Analytics (~68%) */}
              <div className="lg:col-span-8 space-y-4">
                {/* Live Clocked-In Banner */}
                <div className="rounded-[20px] bd-vip-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
                      CLOCKED IN
                    </p>
                    <p className="font-display text-4xl font-black text-white mt-1">
                      {staffClockInTime}
                    </p>
                    <p className="text-xs text-zinc-300 mt-1">
                      {clock.formattedShortDate} · {activeBranch.name}
                    </p>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-300 flex items-center sm:justify-end gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-400" /> TIME ON SHIFT
                    </p>
                    <p className="font-mono-num text-3xl sm:text-4xl font-extrabold text-white mt-1">
                      {shiftClockFormatted}
                    </p>
                    <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/35">
                      ● Running
                    </span>
                  </div>
                </div>

                {/* 2-Col Hours Progress Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-[20px] bd-card p-5 space-y-2.5">
                    <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
                      HOURS TODAY
                    </p>
                    <p className="font-display text-3xl font-black">4 h 12 m</p>
                    <div className="h-2 rounded-full bd-inset overflow-hidden">
                      <div className="w-[52%] h-full bg-amber-400 rounded-full" />
                    </div>
                    <p className="text-xs bd-text-muted">of 8 h shift · 52%</p>
                  </div>

                  <div className="rounded-[20px] bd-card p-5 space-y-2.5">
                    <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
                      HOURS THIS WEEK
                    </p>
                    <p className="font-display text-3xl font-black">13 h 22 m</p>
                    <div className="h-2 rounded-full bd-inset overflow-hidden">
                      <div className="w-[33%] h-full bg-amber-400 rounded-full" />
                    </div>
                    <p className="text-xs bd-text-muted">of 40 h · 33%</p>
                  </div>
                </div>

                {/* Working Hours Bar Chart + Overtime Clock */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-7 rounded-[20px] bd-card p-5 flex flex-col justify-between space-y-5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display font-extrabold text-base">
                        Working hours · this week
                      </h3>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Regular
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Overtime
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-7 gap-2 items-end h-40 pt-4">
                      {[
                        { day: 'Mon 5', top: '9 h 10 m', regH: 76, otH: 18 },
                        { day: 'Tue 6', top: 'Absent', regH: 0, otH: 0, absent: true },
                        { day: 'Wed 7', top: '4 h 12 m', regH: 46, otH: 0, active: true },
                        { day: 'Thu 8', top: '—', regH: 2, otH: 0 },
                        { day: 'Fri 9', top: '—', regH: 2, otH: 0 },
                        { day: 'Sat 10', top: '—', regH: 2, otH: 0 },
                        { day: 'Sun 11', top: 'Off', regH: 0, otH: 0 },
                      ].map((col) => (
                        <div
                          key={col.day}
                          className="flex flex-col items-center justify-between h-full text-center"
                        >
                          <span
                            className={`text-[10px] font-semibold ${
                              col.absent ? 'text-rose-500' : 'bd-text-muted'
                            }`}
                          >
                            {col.top}
                          </span>
                          <div className="w-full flex flex-col items-center justify-end flex-1 py-2">
                            {col.otH > 0 && (
                              <div
                                style={{ height: `${col.otH}%` }}
                                className="w-full max-w-[34px] bg-rose-500 rounded-t-md"
                              />
                            )}
                            {col.regH > 0 && (
                              <div
                                style={{ height: `${col.regH}%` }}
                                className={`w-full max-w-[34px] bg-emerald-600 ${
                                  col.otH > 0 ? 'rounded-b-md' : 'rounded-md'
                                }`}
                              />
                            )}
                          </div>
                          <span
                            className={`text-[11px] ${
                              col.active ? 'font-extrabold' : 'bd-text-muted'
                            }`}
                          >
                            {col.day}
                          </span>
                        </div>
                      ))}
                    </div>

                    <p className="text-xs bd-text-muted">
                      Overtime is counted after the 8 h shift ends at 3:00 PM.
                    </p>
                  </div>

                  {/* Overtime Clock */}
                  <div className="md:col-span-5 rounded-[20px] bd-card p-5 space-y-4">
                    <div>
                      <h3 className="font-display font-extrabold text-base">Overtime clock</h3>
                      <p className="text-xs bd-text-muted mt-0.5">
                        Tracked in hours and minutes after your shift ends.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest bd-text-muted">
                          TODAY
                        </p>
                        <p className="font-display text-2xl font-black">0 h 00 m</p>
                        <p className="text-xs bd-text-muted">0 min · starts 3:00 PM</p>
                      </div>

                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest bd-text-muted">
                          THIS WEEK
                        </p>
                        <p className="font-display text-2xl font-black text-amber-500">1 h 10 m</p>
                        <p className="text-xs bd-text-muted">70 min</p>
                      </div>

                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest bd-text-muted">
                          THIS MONTH
                        </p>
                        <p className="font-display text-2xl font-black text-amber-500">3 h 40 m</p>
                        <div className="h-1.5 rounded-full bd-inset overflow-hidden my-1.5">
                          <div className="w-[31%] h-full bg-amber-400 rounded-full" />
                        </div>
                        <p className="text-xs bd-text-muted">220 min · cap 12 h</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Fixed 4-Tab Bottom Navigation (`S1m`, `S2m`, `S3m`, `S6m`) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 h-16 bd-card border-t bd-divider grid grid-cols-4">
        {(
          [
            { id: 'orders', label: 'Orders', icon: ListChecks },
            { id: 'availability', label: 'Availability', icon: ToggleLeft },
            { id: 'schedule', label: 'Schedule', icon: Calendar },
            { id: 'account', label: 'Account', icon: User },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = staffScreen === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStaffScreen(tab.id)}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold cursor-pointer ${
                active ? 'text-amber-500 font-bold' : 'bd-text-muted'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Walk-in Order Modal */}
      {walkInOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setWalkInOpen(false)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createWalkInOrder(walkInName, walkInItemId, walkInType);
              setWalkInName('');
              setWalkInOpen(false);
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bd-card p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold">New walk-in order</h3>
              <button
                type="button"
                onClick={() => setWalkInOpen(false)}
                className="p-1.5 rounded-full bd-inset cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold bd-text-muted block">Customer name</label>
              <input
                type="text"
                required
                value={walkInName}
                onChange={(e) => setWalkInName(e.target.value)}
                placeholder="e.g. Carlo M."
                className="w-full bd-input rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold bd-text-muted block">Quick item</label>
              <select
                value={walkInItemId}
                onChange={(e) => setWalkInItemId(e.target.value)}
                className="w-full bd-input rounded-xl px-3.5 py-2.5 text-sm"
              >
                {menuItems.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} (₱{m.sizes[0]?.price})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-2">
              {(['pickup', 'dine-in'] as const).map((ft) => (
                <button
                  key={ft}
                  type="button"
                  onClick={() => setWalkInType(ft)}
                  className={`flex-1 py-2 rounded-full text-xs cursor-pointer ${
                    walkInType === ft ? 'bd-pill-active' : 'bd-pill'
                  }`}
                >
                  {ft === 'pickup' ? 'Counter Pick up' : 'Dine-In'}
                </button>
              ))}
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-full bd-btn-primary text-sm cursor-pointer"
            >
              Add to New queue
            </button>
          </form>
        </div>
      )}

      {/* Flag Order to Admin Modal */}
      {flagModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setFlagModalOpen(false)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              flagOrderToAdmin(flagOrderId, flagReason);
              setFlagModalOpen(false);
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bd-card p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold">Flag order to Admin</h3>
              <button
                type="button"
                onClick={() => setFlagModalOpen(false)}
                className="p-1.5 rounded-full bd-inset cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold bd-text-muted block">Select order</label>
              <select
                value={flagOrderId}
                onChange={(e) => setFlagOrderId(e.target.value)}
                className="w-full bd-input rounded-xl px-3.5 py-2.5 text-sm font-mono-num"
              >
                {orders.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.id} · {o.customerName} (₱{o.total})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold bd-text-muted block">Reason</label>
              <textarea
                rows={3}
                value={flagReason}
                onChange={(e) => setFlagReason(e.target.value)}
                className="w-full bd-input rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-full bd-btn-primary text-sm cursor-pointer"
            >
              Send flag to Admin
            </button>
          </form>
        </div>
      )}

      {/* Emergency Leave Modal */}
      {leaveModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setLeaveModalOpen(false)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const targetIso = `${calendarStats.monthPrefix}-${String(selectedDay).padStart(
                2,
                '0'
              )}`;
              setEmergencyDates((prev) =>
                prev.includes(targetIso) ? prev : [...prev, targetIso]
              );
              setLeaveReason('');
              setLeaveModalOpen(false);
              pushToast({
                title: `Emergency Leave Logged (${targetIso})`,
                subtitle: 'Added to Schedule & sent to HR and Branch Manager.',
                tone: 'amber',
              });
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bd-card p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold">File emergency leave</h3>
              <button
                type="button"
                onClick={() => setLeaveModalOpen(false)}
                className="p-1.5 rounded-full bd-inset cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs bd-text-muted">
              Requesting leave notifies HR and your Branch Manager immediately.
            </p>

            <input
              type="text"
              required
              value={leaveReason}
              onChange={(e) => setLeaveReason(e.target.value)}
              placeholder="Reason for emergency leave..."
              className="w-full bd-input rounded-xl px-3.5 py-2.5 text-sm"
            />

            <button
              type="submit"
              className="w-full py-3 rounded-full bd-btn-primary text-sm cursor-pointer"
            >
              Submit leave request
            </button>
          </form>
        </div>
      )}

      <FloatingControls hasMobileBottomNav />
    </div>
  );
};
