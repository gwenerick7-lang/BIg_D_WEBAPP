import React from 'react';
import {
  BookOpen,
  ChefHat,
  ChevronRight,
  Clock,
  Coffee,
  Home,
  MapPin,
  Menu,
  ShieldCheck,
  ShoppingCart,
  Star,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useLiveClock } from '../../services/publicApis';
import { CustomerScreen } from '../../types/menu';
import { BrandLogo } from '../shared/BrandLogo';
import { FloatingControls } from '../shared/FloatingControls';
import {
  CustomerCatalogView,
  CustomerHomeView,
  CustomerProductDetailView,
} from './CustomerHomeCatalogDetail';
import {
  CustomerAccountView,
  CustomerCartView,
  CustomerCheckoutView,
  CustomerContactView,
  CustomerOrderTrackView,
  CustomerPointsView,
  CustomerStoresView,
} from './CustomerCheckoutTrackAccount';

// Per mockup PDFs: Bottom Nav is shown ONLY on these 6 primary screens on Mobile
const MOBILE_BOTTOM_NAV_SCREENS: CustomerScreen[] = [
  'home',
  'catalog',
  'detail',
  'stores',
  'points',
  'account',
];

export const CustomerShell: React.FC = () => {
  const {
    customerScreen,
    setCustomerScreen,
    cart,
    customerProfile,
    branchWeather,
    isMenuDrawerOpen,
    setIsMenuDrawerOpen,
    setMenuBoardsOpen,
    setPortal,
    logoutToAuth,
  } = useStore();
  const clock = useLiveClock();

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const showMobileBottomNav = MOBILE_BOTTOM_NAV_SCREENS.includes(customerScreen);

  const navigate = (screen: CustomerScreen) => {
    setCustomerScreen(screen);
    setIsMenuDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isTopLinkActive = (link: 'home' | 'catalog' | 'stores' | 'points' | 'contact') => {
    if (link === 'home') return customerScreen === 'home' || customerScreen === 'account';
    if (link === 'catalog')
      return (
        customerScreen === 'catalog' ||
        customerScreen === 'detail' ||
        customerScreen === 'delivery' ||
        customerScreen === 'pickup'
      );
    return customerScreen === link;
  };

  const drawerLinks: { id: CustomerScreen; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'catalog', label: 'Menu' },
    { id: 'stores', label: 'Store locator' },
    { id: 'delivery', label: 'Delivery & pick up' },
    { id: 'points', label: 'Big D. Points' },
    { id: 'cart', label: 'Cart' },
    { id: 'account', label: 'Account' },
    { id: 'contact', label: 'Contact us' },
  ];

  return (
    <div className="min-h-screen flex flex-col bd-canvas">
      {/* Global Top Navbar (Screens 02–12) */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-[var(--bd-canvas)]/90 border-b bd-divider">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Hamburger + Official Big D. Logo + Desktop Nav Links */}
          <div className="flex items-center gap-3 sm:gap-6">
            <button
              type="button"
              onClick={() => setIsMenuDrawerOpen(true)}
              aria-label="Open menu drawer"
              className="w-10 h-10 rounded-xl bd-card flex items-center justify-center hover:border-amber-400/50 transition-colors cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <BrandLogo compact onClick={() => navigate('home')} />

            <nav className="hidden md:flex items-center gap-6 pl-2">
              {(
                [
                  { id: 'home', label: 'Home' },
                  { id: 'catalog', label: 'Menu' },
                  { id: 'stores', label: 'Stores' },
                  { id: 'points', label: 'Points' },
                  { id: 'contact', label: 'Contact' },
                ] as const
              ).map((nav) => {
                const active = isTopLinkActive(nav.id);
                return (
                  <button
                    key={nav.id}
                    type="button"
                    onClick={() => navigate(nav.id)}
                    className={`text-sm transition-colors cursor-pointer ${
                      active
                        ? 'font-extrabold text-[var(--bd-text)]'
                        : 'font-medium bd-text-muted hover:text-amber-400'
                    }`}
                  >
                    {nav.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right: Live PHT Clock + Menu Boards + Cart Pill + User Initials Avatar */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <div
              title={`Live Philippine Time (${clock.syncedSource})`}
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bd-card text-xs font-mono-num bd-text-muted"
            >
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-bold text-[var(--bd-text)]">{clock.formattedTime}</span>
              <span>PHT</span>
              {branchWeather && (
                <span className="pl-1 border-l bd-divider text-amber-500 font-bold">
                  {branchWeather.temperatureC}°C
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMenuBoardsOpen(true)}
              title="Official Menu Boards"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-full bd-card text-xs font-semibold bd-text-muted hover:text-amber-400 transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-400" />
              <span>Boards</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('cart')}
              aria-label="Open cart"
              className="inline-flex items-center gap-2 px-3.5 h-10 rounded-full bd-card hover:border-amber-400/60 transition-all cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-zinc-950 text-xs font-mono-num font-extrabold leading-none">
                {totalItems}
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('account')}
              title={`${customerProfile.name} · Account`}
              className="w-10 h-10 rounded-full bg-amber-400/20 border border-amber-400/45 text-amber-500 font-display font-extrabold text-xs flex items-center justify-center cursor-pointer shrink-0"
            >
              {customerProfile.initials}
            </button>
          </div>
        </div>
      </header>

      {/* Hamburger Left Slide-Out Menu Drawer (`Menu drawer.pdf`) */}
      {isMenuDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/60 backdrop-blur-[2px]"
          onClick={() => setIsMenuDrawerOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-80 max-w-[86vw] h-full bd-card border-r bd-divider p-5 flex flex-col justify-between shadow-2xl"
          >
            <div className="space-y-6 overflow-y-auto">
              {/* Profile Identity Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-500 font-display font-extrabold text-sm flex items-center justify-center">
                    {customerProfile.initials}
                  </div>
                  <div>
                    <p className="font-display font-bold text-base leading-tight">
                      {customerProfile.name}
                    </p>
                    <p className="text-xs bd-text-muted">Customer</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMenuDrawerOpen(false)}
                  className="p-1.5 rounded-full bd-inset bd-text-muted cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* 8 Mockup Navigation Rows */}
              <nav className="space-y-1">
                {drawerLinks.map((item) => {
                  const active =
                    customerScreen === item.id ||
                    (item.id === 'delivery' && customerScreen === 'pickup') ||
                    (item.id === 'catalog' && customerScreen === 'detail');
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(item.id)}
                      className={`w-full px-4 py-3 rounded-xl flex items-center justify-between text-sm transition-all cursor-pointer ${
                        active
                          ? 'bg-amber-400/18 text-amber-500 font-bold'
                          : 'hover:bg-[var(--bd-surface-elevated)] font-medium'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronRight className="w-4 h-4 opacity-70" />
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => {
                    setIsMenuDrawerOpen(false);
                    setMenuBoardsOpen(true);
                  }}
                  className="w-full px-4 py-3 rounded-xl flex items-center justify-between text-sm font-medium hover:bg-[var(--bd-surface-elevated)] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-amber-400" />
                    <span>Official Menu Boards</span>
                  </span>
                  <ChevronRight className="w-4 h-4 opacity-70" />
                </button>
              </nav>

              {/* Quick Portal Switcher for Testing Staff & Admin Views */}
              <div className="pt-4 border-t bd-divider space-y-2">
                <p className="px-2 text-[11px] font-bold uppercase tracking-wider bd-text-muted">
                  Role Portals
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMenuDrawerOpen(false);
                      setPortal('staff');
                    }}
                    className="px-3 py-2 rounded-xl bd-inset text-xs font-semibold flex items-center justify-center gap-1.5 hover:border-amber-400/50 cursor-pointer"
                  >
                    <ChefHat className="w-3.5 h-3.5 text-amber-400" />
                    <span>Staff View</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMenuDrawerOpen(false);
                      setPortal('admin');
                    }}
                    className="px-3 py-2 rounded-xl bd-inset text-xs font-semibold flex items-center justify-center gap-1.5 hover:border-amber-400/50 cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                    <span>Admin View</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Log out action */}
            <div className="pt-4">
              <button
                type="button"
                onClick={() => logoutToAuth('customer')}
                className="px-2 py-2 text-sm font-bold text-rose-500 hover:underline cursor-pointer"
              >
                Log out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Screen Content */}
      <main
        className={`flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 ${
          showMobileBottomNav ? 'pb-28 md:pb-16' : 'pb-24 md:pb-16'
        }`}
      >
        {customerScreen === 'home' && <CustomerHomeView />}
        {customerScreen === 'catalog' && <CustomerCatalogView />}
        {customerScreen === 'detail' && <CustomerProductDetailView />}
        {customerScreen === 'cart' && <CustomerCartView />}
        {customerScreen === 'checkout' && <CustomerCheckoutView />}
        {(customerScreen === 'delivery' || customerScreen === 'pickup') && (
          <CustomerOrderTrackView />
        )}
        {customerScreen === 'stores' && <CustomerStoresView />}
        {customerScreen === 'points' && <CustomerPointsView />}
        {customerScreen === 'account' && <CustomerAccountView />}
        {customerScreen === 'contact' && <CustomerContactView />}
      </main>

      {/* Mobile Bottom 5-Tab Bar (Conditional per Mockups!) */}
      {showMobileBottomNav && (
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 h-16 bd-card border-t bd-divider grid grid-cols-5">
          {(
            [
              { id: 'home', label: 'Home', icon: Home },
              { id: 'catalog', label: 'Menu', icon: Coffee },
              { id: 'stores', label: 'Stores', icon: MapPin },
              { id: 'points', label: 'Points', icon: Star },
              { id: 'account', label: 'Account', icon: User },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active =
              customerScreen === tab.id ||
              (tab.id === 'catalog' && customerScreen === 'detail');
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigate(tab.id)}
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
      )}

      {/* Floating Theme Toggle + Ask Big D. Button */}
      <FloatingControls hasMobileBottomNav={showMobileBottomNav} />
    </div>
  );
};
