import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Minus,
  Plus,
  Check,
  Flame,
  Snowflake,
  Sparkles,
  MessageSquare,
} from 'lucide-react';
import {
  CATEGORIES,
  DRINK_ADD_ONS,
  FOOD_EXTRAS_ADDONS,
  FRY_FLAVORS,
  ICE_LEVELS,
  SAUCE_CHOICES,
  SUGAR_LEVELS,
} from '../data/menuData';
import { AddOnItem, MenuItem, SizeOption } from '../types/menu';
import { useStore } from '../context/StoreContext';
import { DrinkArt } from './DrinkArt';

interface ItemCustomizerModalProps {
  item: MenuItem | null;
  onClose: () => void;
}

export const ItemCustomizerModal: React.FC<ItemCustomizerModalProps> = ({
  item,
  onClose,
}) => {
  const { addToCart, soldOutAddOnIds } = useStore();

  const [selectedTemp, setSelectedTemp] = useState<'Iced' | 'Hot'>('Iced');
  const [selectedSize, setSelectedSize] = useState<SizeOption | null>(null);
  const [drinkBase, setDrinkBase] = useState<'Fruit Tea' | 'Sparkling Soda'>('Fruit Tea');
  const [sugarLevel, setSugarLevel] = useState<string>('100%');
  const [iceLevel, setIceLevel] = useState<string>('Normal Ice');
  const [fryFlavor, setFryFlavor] = useState<string>('Sour Cream');
  const [sauceChoice, setSauceChoice] = useState<string>('Garlic Mayo');
  const [selectedAddOns, setSelectedAddOns] = useState<AddOnItem[]>([]);
  const [notes, setNotes] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);

  const hasBothTemps = useMemo(() => {
    if (!item) return false;
    const hasIced = item.sizes.some((s) => s.temp === 'Iced');
    const hasHot = item.sizes.some((s) => s.temp === 'Hot');
    return hasIced && hasHot;
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const defaultSize = item.sizes[0];
    setSelectedTemp(defaultSize.temp || 'Iced');
    setSelectedSize(defaultSize);
    setDrinkBase('Fruit Tea');
    setSugarLevel('100%');
    setIceLevel('Normal Ice');
    setFryFlavor('Sour Cream');
    setSauceChoice('Garlic Mayo');
    setSelectedAddOns([]);
    setNotes('');
    setQuantity(1);
  }, [item]);

  if (!item || !selectedSize) return null;

  const categoryMeta = CATEGORIES.find((c) => c.id === item.category);
  const isDrink = categoryMeta?.group === 'Drinks';

  const visibleSizes = hasBothTemps
    ? item.sizes.filter((s) => s.temp === selectedTemp)
    : item.sizes;

  const handleTempSwitch = (temp: 'Iced' | 'Hot') => {
    setSelectedTemp(temp);
    const matching = item.sizes.find((s) => s.temp === temp);
    if (matching) setSelectedSize(matching);
  };

  const toggleAddOn = (addon: AddOnItem) => {
    if (soldOutAddOnIds.includes(addon.id)) return;
    setSelectedAddOns((prev) =>
      prev.some((a) => a.id === addon.id)
        ? prev.filter((a) => a.id !== addon.id)
        : [...prev, addon]
    );
  };

  const showSugar = isDrink;
  const showIce =
    isDrink &&
    item.customizationType !== 'blended' &&
    selectedSize.temp !== 'Hot';

  const availableAddOns = isDrink
    ? DRINK_ADD_ONS
    : item.customizationType === 'fries' ||
      item.customizationType === 'snack' ||
      item.customizationType === 'rice-meal'
    ? FOOD_EXTRAS_ADDONS
    : [];

  const addOnsSum = selectedAddOns.reduce((s, a) => s + a.price, 0);
  const unitPrice = selectedSize.price + addOnsSum;
  const lineTotal = unitPrice * quantity;

  const handleConfirmAdd = () => {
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
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full sm:max-w-xl max-h-[92vh] bg-[#141418] border border-white/15 rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Item Header */}
        <div className="flex items-start justify-between gap-4 p-5 sm:p-6 border-b border-white/10 bg-zinc-950/60">
          <div className="flex items-center gap-4">
            <DrinkArt visual={item.visual} size="lg" />
            <div>
              <span className="text-[11px] font-mono-num uppercase tracking-wider text-amber-400 font-semibold">
                {categoryMeta?.name}
              </span>
              <h2 className="font-display text-2xl font-extrabold text-white leading-tight mt-0.5">
                {item.name}
              </h2>
              <p className="text-zinc-400 text-xs sm:text-sm mt-1 leading-relaxed">
                {item.description}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Customizer Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* 1. Hot vs Iced Switcher (if item supports both) */}
          {hasBothTemps && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                  1. Choose Temperature
                </label>
                <span className="text-[11px] text-amber-400 font-semibold">Required</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleTempSwitch('Iced')}
                  className={`flex items-center justify-center gap-2 py-3 rounded-2xl border font-semibold text-sm transition-all cursor-pointer ${
                    selectedTemp === 'Iced'
                      ? 'bg-sky-500/15 border-sky-400 text-sky-200 shadow-inner'
                      : 'bg-zinc-900/70 border-white/10 text-zinc-400 hover:text-white'
                  }`}
                >
                  <Snowflake className="w-4 h-4" />
                  <span>Iced (16 oz / 22 oz)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleTempSwitch('Hot')}
                  className={`flex items-center justify-center gap-2 py-3 rounded-2xl border font-semibold text-sm transition-all cursor-pointer ${
                    selectedTemp === 'Hot'
                      ? 'bg-orange-500/15 border-orange-400 text-orange-200 shadow-inner'
                      : 'bg-zinc-900/70 border-white/10 text-zinc-400 hover:text-white'
                  }`}
                >
                  <Flame className="w-4 h-4" />
                  <span>Hot (8 oz / 12 oz)</span>
                </button>
              </div>
            </div>
          )}

          {/* 2. Cup Size / Portion Selector */}
          {visibleSizes.length > 1 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                  {isDrink ? 'Select Cup Size' : 'Select Portion Size'}
                </label>
                <span className="text-[11px] text-amber-400 font-semibold">Required</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {visibleSizes.map((sz) => {
                  const active = selectedSize.id === sz.id;
                  const isBigCup = (sz.oz && sz.oz >= 22) || sz.id === '20pcs';
                  return (
                    <button
                      key={sz.id}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`relative p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                        active
                          ? 'bg-amber-400/12 border-amber-400 text-white shadow-md shadow-amber-400/10'
                          : 'bg-zinc-900/75 border-white/10 text-zinc-300 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {/* Proportional Cup Graphic */}
                        {sz.oz && (
                          <div className="w-7 h-9 flex items-end justify-center">
                            <div
                              className={`rounded-b-md border-2 transition-all ${
                                active
                                  ? 'border-amber-400 bg-amber-400/25'
                                  : 'border-zinc-500 bg-zinc-800'
                              } ${
                                isBigCup
                                  ? 'w-6 h-8'
                                  : sz.oz <= 8
                                  ? 'w-4.5 h-5'
                                  : 'w-5 h-6.5'
                              }`}
                            />
                          </div>
                        )}
                        <div>
                          <p className="font-display font-bold text-base text-white">
                            {sz.label}
                          </p>
                          {sz.sublabel && (
                            <p className="text-xs text-zinc-400">{sz.sublabel}</p>
                          )}
                        </div>
                      </div>
                      <span className="font-mono-num font-bold text-base text-amber-400">
                        ₱{sz.price}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Fruit Tea vs Sparkling Soda Base */}
          {item.customizationType === 'fruit-tea-soda' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                  Concoction Base
                </label>
                <span className="text-[11px] text-amber-400 font-semibold">Pick One</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {(['Fruit Tea', 'Sparkling Soda'] as const).map((base) => (
                  <button
                    key={base}
                    type="button"
                    onClick={() => setDrinkBase(base)}
                    className={`py-2.5 px-4 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                      drinkBase === base
                        ? 'bg-amber-400 text-zinc-950 border-amber-400 font-bold'
                        : 'bg-zinc-900/75 text-zinc-300 border-white/10 hover:border-white/25'
                    }`}
                  >
                    {base === 'Fruit Tea' ? '🍃 Brewed Fruit Tea' : '🫧 Sparkling Fruit Soda'}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 4. French Fries Seasoning Flavor */}
          {item.customizationType === 'fries' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                  Fries Seasoning Flavor
                </label>
                <span className="text-[11px] text-amber-400 font-semibold">Included</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {FRY_FLAVORS.map((flavor) => (
                  <button
                    key={flavor}
                    type="button"
                    onClick={() => setFryFlavor(flavor)}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      fryFlavor === flavor
                        ? 'bg-amber-400 text-zinc-950 border-amber-400 font-bold'
                        : 'bg-zinc-900/80 text-zinc-300 border-white/10 hover:border-white/25'
                    }`}
                  >
                    {flavor}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 5. Sauce / Dressing Extra Choice */}
          {item.customizationType === 'sauce-extra' && (
            <div className="space-y-2.5">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 block">
                Select Sauce / Dressing
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {SAUCE_CHOICES.map((sc) => (
                  <button
                    key={sc}
                    type="button"
                    onClick={() => setSauceChoice(sc)}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      sauceChoice === sc
                        ? 'bg-amber-400 text-zinc-950 border-amber-400 font-bold'
                        : 'bg-zinc-900/80 text-zinc-300 border-white/10 hover:border-white/25'
                    }`}
                  >
                    {sc}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 6. Sugar Level */}
          {showSugar && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                  Sweetness / Sugar Level
                </label>
                <span className="text-xs text-zinc-400 font-mono-num">{sugarLevel}</span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {SUGAR_LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSugarLevel(lvl)}
                    className={`py-2 rounded-xl border text-xs font-mono-num font-bold transition-all cursor-pointer ${
                      sugarLevel === lvl
                        ? 'bg-amber-400 text-zinc-950 border-amber-400'
                        : 'bg-zinc-900/80 text-zinc-300 border-white/10 hover:border-white/25'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 7. Ice Level */}
          {showIce && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                  Ice Level
                </label>
                <span className="text-xs text-zinc-400">{iceLevel}</span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {ICE_LEVELS.map((ice) => (
                  <button
                    key={ice}
                    type="button"
                    onClick={() => setIceLevel(ice)}
                    className={`py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      iceLevel === ice
                        ? 'bg-white text-zinc-950 border-white font-bold'
                        : 'bg-zinc-900/80 text-zinc-300 border-white/10 hover:border-white/25'
                    }`}
                  >
                    {ice}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 8. Add-Ons (Drinks or Food Extras) */}
          {availableAddOns.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isDrink ? 'Drink Add-Ons' : 'Add Meal Extras'}</span>
                </label>
                <span className="text-[11px] text-zinc-400">Optional • Multi-select</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {availableAddOns.map((addon) => {
                  const isCoffeeRestricted = Boolean(addon.coffeeOnly && !item.isCoffeeDrink);
                  const isSoldOut = soldOutAddOnIds.includes(addon.id);
                  const disabled = isCoffeeRestricted || isSoldOut;
                  const checked = selectedAddOns.some((a) => a.id === addon.id);

                  return (
                    <button
                      key={addon.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => toggleAddOn(addon)}
                      className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${
                        disabled
                          ? 'bg-zinc-950/40 border-white/5 opacity-45 cursor-not-allowed'
                          : checked
                          ? 'bg-amber-400/15 border-amber-400 text-white cursor-pointer'
                          : 'bg-zinc-900/75 border-white/10 text-zinc-200 hover:border-white/25 cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-4.5 h-4.5 rounded-md flex items-center justify-center border shrink-0 ${
                            checked
                              ? 'bg-amber-400 border-amber-400 text-zinc-950'
                              : 'border-zinc-600 bg-zinc-950'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">{addon.name}</p>
                          <p className="text-[10px] text-zinc-400 truncate">
                            {isSoldOut
                              ? 'Sold Out'
                              : isCoffeeRestricted
                              ? 'For Coffee Only'
                              : addon.subnote}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-mono-num font-bold text-amber-400 shrink-0">
                        +₱{addon.price}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 9. Special Instructions */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-zinc-400" />
              <span>Special Note for Barista / Kitchen</span>
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={100}
              placeholder={
                isDrink
                  ? 'e.g., Separate pearls, extra napkin, less cream swirl...'
                  : 'e.g., Extra crispy, sauce on the side...'
              }
              className="w-full bg-zinc-900/90 border border-white/10 focus:border-amber-400/60 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Sticky Footer Action Bar */}
        <div className="p-4 sm:p-5 border-t border-white/10 bg-zinc-950/95 flex items-center justify-between gap-4">
          {/* Quantity Stepper */}
          <div className="flex items-center gap-2 bg-zinc-900 border border-white/15 rounded-full p-1">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="w-9 h-9 rounded-full flex items-center justify-center text-zinc-300 hover:bg-white/10 cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-7 text-center font-mono-num font-bold text-sm text-white">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="w-9 h-9 rounded-full flex items-center justify-center text-zinc-300 hover:bg-white/10 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Add to Cart CTA */}
          <button
            type="button"
            onClick={handleConfirmAdd}
            className="flex-1 bg-amber-400 hover:bg-amber-300 active:scale-[0.99] text-zinc-950 font-display font-extrabold py-3.5 px-6 rounded-full flex items-center justify-between shadow-lg shadow-amber-400/20 transition-all cursor-pointer"
          >
            <span>Add to Order</span>
            <span className="font-mono-num text-base">₱{lineTotal}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

