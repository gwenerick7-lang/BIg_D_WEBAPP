import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Ban,
  BookOpen,
  Check,
  Flame,
  Minus,
  Plus,
  Search,
  Snowflake,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  DRINK_ADD_ONS,
  FOOD_EXTRAS_ADDONS,
  FRY_FLAVORS,
  ICE_LEVELS,
  SAUCE_CHOICES,
  SUGAR_LEVELS,
} from '../../data/menuData';
import { AddOnItem, MenuItem, SizeOption } from '../../types/menu';
import { useStore } from '../../context/StoreContext';
import { DrinkArt } from '../DrinkArt';

type CatalogFilterGroup =
  | 'all'
  | 'milk-tea'
  | 'fruit-tea'
  | 'coffee-milk'
  | 'blended'
  | 'pastries-pasta'
  | 'food';

/**
 * Reusable Product Card matching `02 Home.pdf` & `03 Product catalog.pdf`
 */
export const MockupProductCard: React.FC<{
  item: MenuItem;
  wellIndex: number;
  onSelect: (item: MenuItem) => void;
}> = ({ item, wellIndex, onSelect }) => {
  const { soldOutItemIds } = useStore();
  const soldOut = soldOutItemIds.includes(item.id);
  const minPrice = Math.min(...item.sizes.map((s) => s.price));
  const primaryBadge = item.badges?.[0];
  const sizeHint =
    item.sizes.length > 1
      ? item.sizes
          .slice(0, 2)
          .map((s) => s.label)
          .join(' / ')
      : item.sizes[0]?.label;

  return (
    <div
      onClick={() => {
        if (!soldOut) onSelect(item);
      }}
      className={`rounded-[20px] bd-card p-3.5 sm:p-4 flex flex-col justify-between gap-3 transition-all ${
        soldOut
          ? 'opacity-55 cursor-not-allowed'
          : 'hover:border-amber-400/60 cursor-pointer group'
      }`}
    >
      <div className="space-y-3">
        {/* Colored Thumbnail Well */}
        <div
          className={`h-38 sm:h-44 rounded-2xl bd-well-${wellIndex % 3} flex items-center justify-center overflow-hidden relative`}
        >
          <div className="w-full h-full flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
            <DrinkArt visual={item.visual} size="lg" transparent />
          </div>
          {soldOut && (
            <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bd-badge-rose flex items-center gap-1">
              <Ban className="w-3 h-3" /> Sold out
            </span>
          )}
        </div>

        {/* Title + Badge or Size Subtext */}
        <div className="space-y-1.5">
          <h3 className="font-display font-bold text-sm sm:text-base leading-snug line-clamp-1">
            {item.name}
          </h3>
          {primaryBadge ? (
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bd-badge-brand">
              {primaryBadge === 'Bestseller' ? 'Best seller' : primaryBadge}
            </span>
          ) : (
            <p className="text-xs bd-text-muted truncate">{sizeHint}</p>
          )}
        </div>
      </div>

      {/* Bottom Price + Circular Add (+) Button */}
      <div className="flex items-center justify-between pt-1">
        <span className="font-bold text-sm sm:text-base">
          {item.sizes.length > 1 ? `From ₱${minPrice}` : `₱${minPrice}`}
        </span>
        <button
          type="button"
          disabled={soldOut}
          onClick={(e) => {
            e.stopPropagation();
            if (!soldOut) onSelect(item);
          }}
          aria-label={`Customize ${item.name}`}
          className="w-9 h-9 rounded-full bd-btn-primary flex items-center justify-center shadow-md cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.8]" />
        </button>
      </div>
    </div>
  );
};

// ============================================================================
// 02 HOME VIEW (`02 Home.pdf`)
// ============================================================================
export const CustomerHomeView: React.FC = () => {
  const {
    menuItems,
    branches,
    selectedBranchId,
    branchWeather,
    locatingUser,
    requestUserLocation,
    customerPoints,
    setCustomerScreen,
    openProductDetail,
  } = useStore();

  const nearestBranch =
    branches.find((b) => b.id === selectedBranchId) || branches[0];

  const bestSellers = useMemo(() => {
    const pickIds = [
      'ccmt-okinawa-graham',
      'ss-sea-salt-latte',
      'pastry-dubai-chewy-cookie',
      'rm-tapsilog',
      'bl-arjaos-triple-choc',
      'pasta-carbonara',
    ];
    return pickIds
      .map((id) => menuItems.find((m) => m.id === id))
      .filter((m): m is MenuItem => Boolean(m))
      .slice(0, 6);
  }, [menuItems]);

  const pointsToGold = Math.max(0, 1500 - customerPoints);
  const progressPct = Math.min(100, Math.round((customerPoints / 1500) * 100));

  return (
    <div className="space-y-6 sm:space-y-7">
      {/* Hero Banner Card */}
      <section className="rounded-[24px] bd-hero p-6 sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Left Copy */}
          <div className="md:col-span-7 space-y-4">
            <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bd-card text-xs font-semibold">
              <span
                className={`w-2 h-2 rounded-full ${
                  nearestBranch.status === 'Closed now' ? 'bg-rose-500' : 'bg-emerald-500'
                }`}
              />
              <span>
                {nearestBranch.shortName} · {nearestBranch.status} ({nearestBranch.hours})
              </span>
              {branchWeather && (
                <span className="text-amber-500 font-bold">
                  · {branchWeather.temperatureC}°C {branchWeather.conditionLabel}
                </span>
              )}
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-black tracking-tight leading-[1.06]">
              Brewed fresh.
              <br />
              Crafted your way.
            </h1>

            <p className="text-sm sm:text-base bd-text-muted max-w-lg leading-relaxed">
              Cream cheese milk teas, freshly pulled espresso, ice-blended frappes, snacks &amp;
              rice meals. Go Juts (16 oz) or Daks (22 oz) for delivery or pick up.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setCustomerScreen('catalog')}
                className="px-6 py-3 rounded-full bd-btn-primary text-sm cursor-pointer"
              >
                Order now
              </button>
              <button
                type="button"
                onClick={() => setCustomerScreen('stores')}
                className="px-6 py-3 rounded-full bd-btn-secondary text-sm cursor-pointer"
              >
                Find a store
              </button>
            </div>
          </div>

          {/* Right Artwork Box */}
          <div className="md:col-span-5">
            <div className="h-56 sm:h-68 rounded-2xl bd-hero-art flex items-center justify-center gap-2 p-3 overflow-hidden">
              <DrinkArt
                visual={{
                  primary: '#754621',
                  secondary: '#c98e54',
                  foam: '#f2e2c4',
                  hasPearls: true,
                  imageUrl: '/assets/uno-menu/ccmt-okinawa-graham.png',
                  modelUrl: '/assets/models/ccmt-okinawa-graham.glb',
                  kind: 'milktea',
                }}
                size="xl"
                transparent
                interactive3D
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4 Quick Category / Order Cards (4 cols on Web, 2x2 on Mobile) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <button
          type="button"
          onClick={() => setCustomerScreen('catalog')}
          className="text-left rounded-2xl bd-card p-4 hover:border-amber-400/60 transition-all cursor-pointer"
        >
          <p className="font-display font-bold text-base">Milk Teas</p>
          <p className="text-xs bd-text-muted mt-0.5">17 items from ₱70</p>
        </button>

        <button
          type="button"
          onClick={() => setCustomerScreen('catalog')}
          className="text-left rounded-2xl bd-card p-4 hover:border-amber-400/60 transition-all cursor-pointer"
        >
          <p className="font-display font-bold text-base">Drinks &amp; Frappes</p>
          <p className="text-xs bd-text-muted mt-0.5">21 items from ₱75</p>
        </button>

        <button
          type="button"
          onClick={() => setCustomerScreen('catalog')}
          className="text-left rounded-2xl bd-card p-4 hover:border-amber-400/60 transition-all cursor-pointer"
        >
          <p className="font-display font-bold text-base">Coffee &amp; Meals</p>
          <p className="text-xs bd-text-muted mt-0.5">21 items from ₱70</p>
        </button>

        <button
          type="button"
          onClick={() => setCustomerScreen('delivery')}
          className="text-left rounded-2xl bd-card p-4 hover:border-amber-400/60 transition-all cursor-pointer"
        >
          <p className="font-display font-bold text-base">Delivery &amp; pick up</p>
          <p className="text-xs bd-text-muted mt-0.5">Track an order</p>
        </button>
      </section>

      {/* Big D. Points VIP Card + Nearest Store Split Row */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* VIP Dark Points Card */}
        <div className="rounded-[20px] bd-vip-card p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">
                BIG D. POINTS
              </p>
              <p className="font-display text-4xl font-black text-white mt-1">
                {customerPoints.toLocaleString()}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCustomerScreen('points')}
              className="px-4 py-2 rounded-full bg-amber-400 hover:bg-amber-300 text-zinc-950 text-xs font-extrabold cursor-pointer mt-2"
            >
              View points
            </button>
          </div>

          <div className="space-y-2">
            <div className="h-2 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-amber-400 rounded-full transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="text-xs text-zinc-300">
              {pointsToGold > 0
                ? `${pointsToGold} points to Gold Cup`
                : 'Gold Cup tier unlocked!'}
            </p>
          </div>
        </div>

        {/* Nearest Store Card */}
        <div className="rounded-[20px] bd-card p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
                NEAREST STORE · {nearestBranch.distanceMi} MI ({nearestBranch.distanceKm} KM)
              </p>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  nearestBranch.status === 'Closed now'
                    ? 'bd-badge-rose'
                    : nearestBranch.status === 'Opening Soon'
                    ? 'bd-badge-amber'
                    : 'bd-badge-emerald'
                }`}
              >
                {nearestBranch.status}
              </span>
            </div>
            <h3 className="font-display text-xl font-extrabold mt-1">{nearestBranch.name}</h3>
            <p className="text-xs sm:text-sm bd-text-muted mt-1">{nearestBranch.address}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCustomerScreen('stores')}
              className="px-5 py-2.5 rounded-full bd-btn-secondary text-xs sm:text-sm cursor-pointer"
            >
              Open store locator
            </button>
            <button
              type="button"
              onClick={requestUserLocation}
              disabled={locatingUser}
              className="px-4 py-2.5 rounded-full bd-pill text-xs font-bold text-amber-500 cursor-pointer"
            >
              {locatingUser ? 'Locating...' : 'Use my GPS'}
            </button>
          </div>
        </div>
      </section>

      {/* Best Sellers Grid */}
      <section className="space-y-4 pt-1">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-extrabold">Best sellers</h2>
          <button
            type="button"
            onClick={() => setCustomerScreen('catalog')}
            className="px-4 py-2 rounded-full bd-btn-secondary text-xs sm:text-sm cursor-pointer"
          >
            See menu
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {bestSellers.map((item, idx) => (
            <MockupProductCard
              key={item.id}
              item={item}
              wellIndex={idx}
              onSelect={openProductDetail}
            />
          ))}
        </div>
      </section>
    </div>
  );
};

// ============================================================================
// 03 PRODUCT CATALOG VIEW (`03 Product catalog.pdf`)
// ============================================================================
export const CustomerCatalogView: React.FC = () => {
  const { menuItems, openProductDetail, setMenuBoardsOpen } = useStore();
  const [filterGroup, setFilterGroup] = useState<CatalogFilterGroup>('all');
  const [query, setQuery] = useState('');

  const filterPills: { id: CatalogFilterGroup; label: string }[] = [
    { id: 'all', label: 'All Menu' },
    { id: 'milk-tea', label: 'Milk Tea' },
    { id: 'fruit-tea', label: 'Fruit Tea & Soda' },
    { id: 'coffee-milk', label: 'Coffee, Sea Salt & Milk' },
    { id: 'blended', label: 'Blended' },
    { id: 'pastries-pasta', label: 'Pastries & Pasta' },
    { id: 'food', label: 'Snacks & Rice Meals' },
  ];

  const groupedSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATEGORIES.filter((cat) => {
      if (filterGroup === 'milk-tea') {
        return (
          cat.id === 'classic-milk-tea' ||
          cat.id === 'deluxe-milk-tea' ||
          cat.id === 'cream-cheese-milk-tea'
        );
      }
      if (filterGroup === 'fruit-tea') return cat.id === 'fruit-tea-soda';
      if (filterGroup === 'coffee-milk')
        return (
          cat.id === 'coffee-extraction' ||
          cat.id === 'sea-salt-series' ||
          cat.id === 'milk-based'
        );
      if (filterGroup === 'blended') return cat.id === 'blended';
      if (filterGroup === 'pastries-pasta')
        return cat.id === 'pastries' || cat.id === 'pasta';
      if (filterGroup === 'food')
        return cat.id === 'snacks' || cat.id === 'rice-meals' || cat.id === 'extras';
      return true;
    })
      .map((cat) => ({
        ...cat,
        items: menuItems.filter((item) => {
          if (item.category !== cat.id) return false;
          if (!q) return true;
          return `${item.name} ${item.description}`.toLowerCase().includes(q);
        }),
      }))
      .filter((sec) => sec.items.length > 0);
  }, [menuItems, filterGroup, query]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-black">Menu</h1>
          <p className="text-sm bd-text-muted mt-1">
            Drinks come Juts (16 oz), Daks (22 oz), or Hot (8/12 oz). Snacks &amp; meals are cooked
            to order.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMenuBoardsOpen(true)}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-full bd-btn-secondary text-xs sm:text-sm cursor-pointer"
        >
          <BookOpen className="w-4 h-4 text-amber-500" />
          <span>Official Menu Boards</span>
        </button>
      </div>

      {/* Filter Pills + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {filterPills.map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setFilterGroup(pill.id)}
              className={`shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm transition-all cursor-pointer ${
                filterGroup === pill.id ? 'bd-pill-active' : 'bd-pill'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 bd-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Okinawa, Latte, Tonkatsu..."
            className="w-full bd-input rounded-full pl-9 pr-8 py-2 text-xs sm:text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 bd-text-muted cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Category Sections */}
      {groupedSections.length === 0 ? (
        <div className="rounded-3xl bd-card p-12 text-center space-y-3">
          <p className="font-display text-lg font-bold">No items matched your search</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setFilterGroup('all');
            }}
            className="px-5 py-2.5 rounded-full bd-btn-primary text-xs cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="space-y-9">
          {groupedSections.map((sec) => (
            <section key={sec.id} className="space-y-3.5">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold">{sec.name}</h2>
                <p className="text-xs bd-text-muted">{sec.subtitle}</p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {sec.items.map((item, idx) => (
                  <MockupProductCard
                    key={item.id}
                    item={item}
                    wellIndex={idx}
                    onSelect={openProductDetail}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 04 PRODUCT DETAIL VIEW (`04 Product detail.pdf`)
// ============================================================================
export const CustomerProductDetailView: React.FC = () => {
  const {
    selectedProduct,
    menuItems,
    addToCart,
    soldOutAddOnIds,
    setCustomerScreen,
    openProductDetail,
  } = useStore();

  const item = selectedProduct || menuItems[0];

  const [selectedTemp, setSelectedTemp] = useState<'Iced' | 'Hot'>('Iced');
  const [selectedSize, setSelectedSize] = useState<SizeOption>(item.sizes[0]);
  const [drinkBase, setDrinkBase] = useState<'Fruit Tea' | 'Sparkling Soda'>('Fruit Tea');
  const [sugarLevel, setSugarLevel] = useState<string>('100%');
  const [iceLevel, setIceLevel] = useState<string>('Normal Ice');
  const [fryFlavor, setFryFlavor] = useState<string>('Sour Cream');
  const [sauceChoice, setSauceChoice] = useState<string>('Garlic Mayo');
  const [selectedAddOns, setSelectedAddOns] = useState<AddOnItem[]>([]);
  const [notes, setNotes] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);

  useEffect(() => {
    const def = item.sizes[0];
    setSelectedTemp(def.temp || 'Iced');
    setSelectedSize(def);
    setDrinkBase('Fruit Tea');
    setSugarLevel('100%');
    setIceLevel('Normal Ice');
    setFryFlavor('Sour Cream');
    setSauceChoice('Garlic Mayo');
    setSelectedAddOns([]);
    setNotes('');
    setQuantity(1);
  }, [item]);

  const categoryMeta = CATEGORIES.find((c) => c.id === item.category);
  const isDrink = categoryMeta?.group === 'Drinks';
  const hasBothTemps =
    item.sizes.some((s) => s.temp === 'Iced') && item.sizes.some((s) => s.temp === 'Hot');

  const visibleSizes = hasBothTemps
    ? item.sizes.filter((s) => s.temp === selectedTemp)
    : item.sizes;

  const showSugar = isDrink;
  const showIce =
    isDrink && item.customizationType !== 'blended' && selectedSize.temp !== 'Hot';

  const availableAddOns = isDrink
    ? DRINK_ADD_ONS
    : item.customizationType === 'fries' ||
      item.customizationType === 'snack' ||
      item.customizationType === 'rice-meal'
    ? FOOD_EXTRAS_ADDONS
    : [];

  const toggleAddOn = (addon: AddOnItem) => {
    if (soldOutAddOnIds.includes(addon.id)) return;
    if (addon.coffeeOnly && !item.isCoffeeDrink) return;
    setSelectedAddOns((prev) =>
      prev.some((a) => a.id === addon.id)
        ? prev.filter((a) => a.id !== addon.id)
        : [...prev, addon]
    );
  };

  const addOnsTotal = selectedAddOns.reduce((s, a) => s + a.price, 0);
  const unitPrice = selectedSize.price + addOnsTotal;
  const lineTotal = unitPrice * quantity;
  const pointsEarned = Math.floor(lineTotal / 10);

  const pairsWellWith = useMemo(() => {
    const pairIds = isDrink
      ? ['sn-french-fries', 'rm-pork-tonkatsu']
      : ['dmt-okinawa', 'ce-caramel-macchiato'];
    return pairIds
      .map((id) => menuItems.find((m) => m.id === id))
      .filter((m): m is MenuItem => m !== undefined && m.id !== item.id);
  }, [isDrink, menuItems, item.id]);

  const handleAddToCart = () => {
    addToCart({
      menuItemId: item.id,
      name: item.name,
      category: item.category,
      selectedSize,
      drinkBase: item.customizationType === 'fruit-tea-soda' ? drinkBase : undefined,
      sugarLevel: showSugar ? sugarLevel : undefined,
      iceLevel: showIce ? iceLevel : undefined,
      fryFlavor: item.customizationType === 'fries' ? fryFlavor : undefined,
      sauceChoice: item.customizationType === 'sauce-extra' ? sauceChoice : undefined,
      addOns: selectedAddOns,
      notes: notes.trim() || undefined,
      quantity,
      unitPrice,
    });
  };

  return (
    <div className="space-y-8">
      {/* Top Back Action */}
      <div>
        <button
          type="button"
          onClick={() => setCustomerScreen('catalog')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bd-btn-secondary text-xs sm:text-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to menu</span>
        </button>
      </div>

      {/* Main 2-Column Product Detail Grid (`04 Product detail.pdf`) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-10 items-start">
        {/* Left Large Illustration / Photo / Interactive 3D Box */}
        <div className="md:col-span-5">
          <div className="aspect-square rounded-3xl bd-well-0 border bd-divider flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
            <DrinkArt visual={item.visual} size="xl" transparent interactive3D />
          </div>
        </div>

        {/* Right Customization & Add to Cart Column */}
        <div className="md:col-span-7 space-y-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {item.badges?.map((b) => (
                <span
                  key={b}
                  className="px-2.5 py-0.5 rounded-full text-xs font-bold bd-badge-brand"
                >
                  {b === 'Bestseller' ? 'Best seller' : b}
                </span>
              ))}
              <span className="text-xs font-semibold bd-text-muted">{categoryMeta?.name}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-black">{item.name}</h1>
            <p className="text-sm sm:text-base bd-text-muted leading-relaxed">
              {item.description}
            </p>
          </div>

          {/* Hot vs Iced Switcher */}
          {hasBothTemps && (
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
                TEMPERATURE
              </p>
              <div className="flex flex-wrap gap-2.5">
                {(['Iced', 'Hot'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setSelectedTemp(t);
                      const first = item.sizes.find((s) => s.temp === t);
                      if (first) setSelectedSize(first);
                    }}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer ${
                      selectedTemp === t
                        ? 'bd-card border-2 !border-amber-400 font-bold'
                        : 'bd-card'
                    }`}
                  >
                    {t === 'Iced' ? (
                      <Snowflake className="w-3.5 h-3.5 text-sky-400" />
                    ) : (
                      <Flame className="w-3.5 h-3.5 text-orange-400" />
                    )}
                    <span>{t}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Portion / Cup Size Selector (`PORTION` in mockup) */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
              {isDrink ? 'CUP SIZE' : 'PORTION'}
            </p>
            <div className="flex flex-wrap gap-2.5">
              {visibleSizes.map((sz) => {
                const active = selectedSize.id === sz.id;
                return (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`px-4 py-2.5 rounded-xl text-sm transition-all cursor-pointer ${
                      active
                        ? 'bd-card !border-[1.5px] !border-amber-400 font-bold'
                        : 'bd-card hover:border-amber-400/40'
                    }`}
                  >
                    {sz.label}
                    {sz.sublabel && !sz.label.includes(sz.sublabel) ? ` (${sz.sublabel})` : ''} · ₱
                    {sz.price}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fruit Tea vs Sparkling Soda Base */}
          {item.customizationType === 'fruit-tea-soda' && (
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
                DRINK BASE
              </p>
              <div className="flex flex-wrap gap-2">
                {(['Fruit Tea', 'Sparkling Soda'] as const).map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setDrinkBase(b)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                      drinkBase === b
                        ? 'bd-card !border-[1.5px] !border-amber-400 font-bold'
                        : 'bd-card'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Fries Flavor */}
          {item.customizationType === 'fries' && (
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
                SEASONING FLAVOR
              </p>
              <div className="flex flex-wrap gap-2">
                {FRY_FLAVORS.map((fl) => (
                  <button
                    key={fl}
                    type="button"
                    onClick={() => setFryFlavor(fl)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                      fryFlavor === fl
                        ? 'bd-card !border-[1.5px] !border-amber-400 font-bold'
                        : 'bd-card'
                    }`}
                  >
                    {fl}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Sauce Extra */}
          {item.customizationType === 'sauce-extra' && (
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
                SAUCE CHOICE
              </p>
              <div className="flex flex-wrap gap-2">
                {SAUCE_CHOICES.map((sc) => (
                  <button
                    key={sc}
                    type="button"
                    onClick={() => setSauceChoice(sc)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                      sauceChoice === sc
                        ? 'bd-card !border-[1.5px] !border-amber-400 font-bold'
                        : 'bd-card'
                    }`}
                  >
                    {sc}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Sugar & Ice Levels */}
          {(showSugar || showIce) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {showSugar && (
                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
                    SUGAR LEVEL ({sugarLevel})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {SUGAR_LEVELS.map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setSugarLevel(lvl)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-mono-num cursor-pointer ${
                          sugarLevel === lvl ? 'bd-pill-active' : 'bd-pill'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {showIce && (
                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
                    ICE LEVEL
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {ICE_LEVELS.map((ice) => (
                      <button
                        key={ice}
                        type="button"
                        onClick={() => setIceLevel(ice)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs cursor-pointer ${
                          iceLevel === ice ? 'bd-pill-active' : 'bd-pill'
                        }`}
                      >
                        {ice}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Add-Ons / Extras */}
          {availableAddOns.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
                {isDrink ? 'ADD-ONS' : 'MEAL EXTRAS'}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {availableAddOns.map((addon) => {
                  const restricted = Boolean(addon.coffeeOnly && !item.isCoffeeDrink);
                  const soldOut = soldOutAddOnIds.includes(addon.id);
                  const disabled = restricted || soldOut;
                  const checked = selectedAddOns.some((a) => a.id === addon.id);

                  return (
                    <button
                      key={addon.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => toggleAddOn(addon)}
                      className={`px-3 py-2 rounded-xl text-left flex items-center justify-between gap-1.5 text-xs transition-all ${
                        disabled
                          ? 'bd-inset opacity-40 cursor-not-allowed'
                          : checked
                          ? 'bd-card !border-[1.5px] !border-amber-400 font-bold cursor-pointer'
                          : 'bd-card cursor-pointer'
                      }`}
                    >
                      <span className="truncate flex items-center gap-1.5">
                        {checked && <Check className="w-3 h-3 text-amber-500 shrink-0" />}
                        <span className="truncate">{addon.name}</span>
                      </span>
                      <span className="font-mono-num text-amber-500 font-bold shrink-0">
                        +₱{addon.price}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Optional Note */}
          <div>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Special note for barista / kitchen (optional)"
              className="w-full bd-input rounded-xl px-3.5 py-2.5 text-xs sm:text-sm"
            />
          </div>

          {/* Quantity Stepper + Earns X Big D. Points Row */}
          <div className="flex items-center justify-between pt-1">
            <div className="inline-flex items-center gap-3 px-3.5 py-2 rounded-full bd-card">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-6 h-6 rounded-full flex items-center justify-center bd-text-muted hover:text-amber-500 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-5 text-center font-mono-num font-bold text-sm">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="w-6 h-6 rounded-full flex items-center justify-center bd-text-muted hover:text-amber-500 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <span className="text-xs sm:text-sm bd-text-muted">
              Earns <strong className="text-[var(--bd-text)]">{pointsEarned}</strong> Big D. Points
            </span>
          </div>

          {/* Full-width Add to Cart CTA */}
          <button
            type="button"
            onClick={handleAddToCart}
            className="w-full py-3.5 rounded-full bd-btn-primary text-sm sm:text-base shadow-lg shadow-amber-400/15 cursor-pointer"
          >
            Add to cart · ₱{lineTotal}
          </button>
        </div>
      </div>

      {/* Pairs Well With Section (`04 Product detail.pdf`) */}
      <section className="space-y-4 pt-4">
        <h2 className="font-display text-xl sm:text-2xl font-extrabold">Pairs well with</h2>
        <div className="grid grid-cols-2 md:w-2/3 gap-4">
          {pairsWellWith.map((pair, idx) => (
            <MockupProductCard
              key={pair.id}
              item={pair}
              wellIndex={idx + 1}
              onSelect={openProductDetail}
            />
          ))}
        </div>
      </section>
    </div>
  );
};
