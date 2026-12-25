import React, { useState } from 'react';
import {
  ChefHat,
  Clock,
  Coffee,
  LayoutGrid,
  ListOrdered,
  MoreHorizontal,
  Power,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { AdminScreen } from '../../types/menu';
import { useStore } from '../../context/StoreContext';
import { useLiveClock } from '../../services/publicApis';
import { BrandLogo } from '../shared/BrandLogo';
import { FloatingControls } from '../shared/FloatingControls';
import {
  AdminBranchesView,
  AdminDashboardView,
  AdminMenuPricesView,
  AdminOrdersView,
} from './AdminOverviewCatalog';
import {
  AdminAttendanceView,
  AdminAuditLogView,
  AdminCustomersView,
  AdminMobileMoreView,
  AdminPointsView,
  AdminReportsView,
  AdminSelfieReviewView,
  AdminStaffRolesView,
} from './AdminPeopleInsights';
import { AdminAprioriView } from './AdminAprioriView';

const SEARCH_PLACEHOLDERS: Record<AdminScreen, string> = {
  dashboard: 'Search orders, staff, items',
  orders: 'Search orders, customers, riders',
  menu: 'Search items, categories, add-ons',
  branches: 'Search branches, zones, managers',
  staff: 'Search staff, roles, branches',
  attendance: 'Search staff, branches, selfies',
  'selfie-review': 'Search staff, branches, selfies',
  points: 'Search members, rewards, ledger',
  apriori: 'Search SKU, bundle item, or rule #ID',
  customers: 'Search customers by name, email, phone',
  reports: 'Search reports, items, branches',
  audit: 'Search by actor, action, order or item',
  more: 'Search admin settings',
};

export const AdminShell: React.FC = () => {
  const {
    adminScreen,
    setAdminScreen,
    orders,
    attendanceRecords,
    staffMembers,
    activeMiningRun,
    latestOilTick,
    setPortal,
    logoutToAuth,
    pushToast,
  } = useStore();

  const [globalSearch, setGlobalSearch] = useState('');
  const clock = useLiveClock();

  const flaggedAttendanceCount = attendanceRecords.filter(
    (r) => r.result !== 'Verified'
  ).length;
  const pendingStaffCount = staffMembers.filter((s) => s.status === 'Pending').length;
  const activeOrdersCount = orders.filter(
    (o) => o.status === 'pending' || o.status === 'preparing' || o.status === 'flagged'
  ).length;

  const navigate = (s: AdminScreen) => {
    setAdminScreen(s);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sidebarGroups: {
    heading: string;
    items: { id: AdminScreen; label: string; badge?: number; alert?: boolean }[];
  }[] = [
    {
      heading: 'OVERVIEW',
      items: [
        { id: 'dashboard', label: 'Dashboard' },
        { id: 'orders', label: 'Orders', badge: 71 },
      ],
    },
    {
      heading: 'CATALOG',
      items: [
        { id: 'menu', label: 'Menu & prices' },
        { id: 'branches', label: 'Branches' },
      ],
    },
    {
      heading: 'PEOPLE',
      items: [
        { id: 'staff', label: 'Staff & roles', badge: Math.max(1, pendingStaffCount), alert: true },
        { id: 'attendance', label: 'Attendance', badge: flaggedAttendanceCount, alert: true },
        { id: 'customers', label: 'Customers' },
        { id: 'points', label: 'Big D. Points' },
      ],
    },
    {
      heading: 'INSIGHTS',
      items: [
        {
          id: 'apriori',
          label: 'Apriori & rules',
          badge: activeMiningRun.newRulesCount,
        },
        { id: 'reports', label: 'Reports' },
        { id: 'audit', label: 'Audit log' },
      ],
    },
  ];

  const isMoreSubScreen = [
    'more',
    'branches',
    'attendance',
    'selfie-review',
    'points',
    'apriori',
    'customers',
    'reports',
    'audit',
  ].includes(adminScreen);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bd-canvas">
      {/* =================================================================== */}
      {/* DESKTOP FIXED DARK CHALKBOARD SIDEBAR (Stays Dark in Dark & Light!) */}
      {/* =================================================================== */}
      <aside className="hidden md:flex md:w-60 lg:w-64 shrink-0 bg-[#111115] text-white border-r border-white/10 flex-col justify-between p-4 sticky top-0 h-screen overflow-y-auto">
        <div className="space-y-6">
          {/* Brand + Role Scope */}
          <div className="space-y-2.5 px-1">
            <BrandLogo forceDarkSurface compact onClick={() => navigate('dashboard')} />
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-400 text-zinc-950">
                ADMIN
              </span>
              <span className="text-xs text-zinc-400">All 4 branches</span>
            </div>
          </div>

          {/* Grouped Sidebar Navigation */}
          <nav className="space-y-5">
            {sidebarGroups.map((group) => (
              <div key={group.heading} className="space-y-1">
                <p className="px-2.5 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                  {group.heading}
                </p>
                {group.items.map((item) => {
                  const active =
                    adminScreen === item.id ||
                    (item.id === 'attendance' && adminScreen === 'selfie-review');
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(item.id)}
                      className={`w-full px-3 py-2 rounded-xl flex items-center justify-between text-sm transition-all cursor-pointer ${
                        active
                          ? 'bg-white/10 text-white font-bold'
                          : 'text-zinc-300 hover:bg-white/5 hover:text-white font-medium'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className={`w-3 h-3 rounded-[4px] ${
                            active
                              ? 'bg-amber-400'
                              : 'border border-zinc-600 bg-transparent'
                          }`}
                        />
                        <span>{item.label}</span>
                      </span>

                      {typeof item.badge === 'number' && item.badge > 0 && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-mono-num font-bold ${
                            item.alert
                              ? 'bg-rose-500 text-white'
                              : 'bg-white/10 text-zinc-300'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>

          {/* Quick Portal Switcher */}
          <div className="pt-3 border-t border-white/10 space-y-1.5">
            <p className="px-2 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
              SWITCH PORTAL
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setPortal('customer')}
                className="py-1.5 px-2 rounded-lg bg-white/6 hover:bg-white/12 text-xs text-zinc-200 flex items-center justify-center gap-1 cursor-pointer"
              >
                <ShoppingBag className="w-3 h-3 text-amber-400" />
                <span>Customer</span>
              </button>
              <button
                type="button"
                onClick={() => setPortal('staff')}
                className="py-1.5 px-2 rounded-lg bg-white/6 hover:bg-white/12 text-xs text-zinc-200 flex items-center justify-center gap-1 cursor-pointer"
              >
                <ChefHat className="w-3 h-3 text-amber-400" />
                <span>Staff</span>
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar Footer Profile Card */}
        <div className="mt-6 rounded-2xl bg-white/7 border border-white/10 p-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-amber-400 text-zinc-950 font-display font-extrabold text-xs flex items-center justify-center shrink-0">
              LM
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">Lia Mendoza</p>
              <p className="text-[11px] text-zinc-400 truncate">Owner · Admin</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => logoutToAuth('admin')}
            title="Sign out"
            className="p-2 rounded-xl hover:bg-white/10 text-zinc-300 hover:text-rose-400 transition-colors cursor-pointer shrink-0"
          >
            <Power className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* =================================================================== */}
      {/* MOBILE TOP BAR (`Am1`–`Am10`)                                       */}
      {/* =================================================================== */}
      <header className="md:hidden sticky top-0 z-30 backdrop-blur-xl bg-[var(--bd-canvas)]/90 border-b bd-divider px-4 h-15 flex items-center justify-between">
        <BrandLogo compact badge="Admin" onClick={() => navigate('dashboard')} />
        <button
          type="button"
          onClick={() => navigate('more')}
          className="w-9 h-9 rounded-full bg-amber-400 text-zinc-950 font-display font-extrabold text-xs flex items-center justify-center cursor-pointer"
        >
          LM
        </button>
      </header>

      {/* =================================================================== */}
      {/* MAIN SCROLLABLE ADMIN CANVAS                                        */}
      {/* =================================================================== */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Desktop Global Topbar */}
        <div className="hidden md:flex items-center justify-between gap-4 px-8 pt-6 pb-2">
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder={SEARCH_PLACEHOLDERS[adminScreen]}
            className="w-88 bd-input rounded-xl px-4 py-2.5 text-sm"
          />

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('apriori')}
              title="Macro Oil Guardrail & Apriori Bonus Cap"
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-mono-num font-bold cursor-pointer ${
                latestOilTick.bonusCapMultiplier < 1 ? 'bd-badge-amber' : 'bd-badge-emerald'
              }`}
            >
              <span>Oil ${latestOilTick.priceValue.toFixed(2)}</span>
              <span>
                {latestOilTick.pctChange24h >= 0
                  ? `+${latestOilTick.pctChange24h.toFixed(1)}% ▲`
                  : `${latestOilTick.pctChange24h.toFixed(1)}% ▼`}
              </span>
              <span className="opacity-80">
                · {Math.round(latestOilTick.bonusCapMultiplier * 100)}% Cap
              </span>
            </button>
            <div
              title={`Synced via ${clock.syncedSource}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bd-card text-xs font-mono-num"
            >
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-bold">{clock.formattedTime}</span>
              <span className="bd-text-muted">PHT</span>
            </div>
            <button
              type="button"
              className="px-4 py-2 rounded-full bd-btn-secondary text-xs font-semibold cursor-pointer"
            >
              Today ▾
            </button>
            <button
              type="button"
              onClick={() =>
                pushToast({
                  title: 'CSV Export Downloaded',
                  subtitle: `big-d-${adminScreen}-report.csv`,
                  tone: 'emerald',
                })
              }
              className="px-4 py-2 rounded-full bd-btn-secondary text-xs font-semibold cursor-pointer"
            >
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => navigate('attendance')}
              title="3 items need attention"
              className="w-9 h-9 rounded-full bd-card flex items-center justify-center text-xs font-mono-num font-extrabold text-rose-500 cursor-pointer"
            >
              3
            </button>
          </div>
        </div>

        {/* Active Admin Screen */}
        <main className="flex-1 px-4 sm:px-6 md:px-8 py-5 md:py-6 pb-28 md:pb-16 max-w-7xl w-full mx-auto">
          {adminScreen === 'dashboard' && <AdminDashboardView searchQuery={globalSearch} />}
          {adminScreen === 'orders' && <AdminOrdersView searchQuery={globalSearch} />}
          {adminScreen === 'menu' && <AdminMenuPricesView searchQuery={globalSearch} />}
          {adminScreen === 'branches' && <AdminBranchesView />}
          {adminScreen === 'staff' && <AdminStaffRolesView searchQuery={globalSearch} />}
          {adminScreen === 'attendance' && <AdminAttendanceView searchQuery={globalSearch} />}
          {adminScreen === 'selfie-review' && <AdminSelfieReviewView />}
          {adminScreen === 'points' && <AdminPointsView searchQuery={globalSearch} />}
          {adminScreen === 'apriori' && <AdminAprioriView searchQuery={globalSearch} />}
          {adminScreen === 'customers' && <AdminCustomersView searchQuery={globalSearch} />}
          {adminScreen === 'reports' && <AdminReportsView />}
          {adminScreen === 'audit' && <AdminAuditLogView searchQuery={globalSearch} />}
          {adminScreen === 'more' && <AdminMobileMoreView />}
        </main>
      </div>

      {/* =================================================================== */}
      {/* MOBILE FIXED 5-TAB BOTTOM BAR (`Am1`–`Am10`)                        */}
      {/* =================================================================== */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 h-16 bd-card border-t bd-divider grid grid-cols-5">
        {(
          [
            { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
            { id: 'orders', label: 'Orders', icon: ListOrdered, badge: activeOrdersCount },
            { id: 'menu', label: 'Menu', icon: Coffee },
            { id: 'staff', label: 'Staff', icon: Users, badge: Math.max(1, pendingStaffCount) },
            { id: 'more', label: 'More', icon: MoreHorizontal },
          ] as { id: AdminScreen; label: string; icon: React.FC<{ className?: string }>; badge?: number }[]
        ).map((tab) => {
          const Icon = tab.icon;
          const active =
            adminScreen === tab.id || (tab.id === 'more' && isMoreSubScreen);
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigate(tab.id)}
              className={`relative flex flex-col items-center justify-center gap-1 text-[11px] font-semibold cursor-pointer ${
                active ? 'text-amber-500 font-bold' : 'bd-text-muted'
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {tab.badge && tab.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[9px] font-bold leading-none">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <FloatingControls hasMobileBottomNav />
    </div>
  );
};
