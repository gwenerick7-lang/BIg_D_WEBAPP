import React, { useState } from 'react';
import {
  Crosshair,
  ExternalLink,
  Minus,
  Navigation,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { MENU_ITEMS } from '../../data/menuData';
import { formatRuleLabel } from '../../services/loyaltyRuleService';
import {
  formatManilaTime,
  getGoogleMapsDirectionsUrl,
  getGoogleMapsSearchUrl,
  useLiveClock,
} from '../../services/publicApis';
import { BranchInfo, FulfillmentType, PaymentMethod } from '../../types/menu';
import { useStore } from '../../context/StoreContext';
import { DrinkArt } from '../DrinkArt';
import { GoogleMapEmbed } from '../shared/GoogleMapEmbed';

// ============================================================================
// 05 CART VIEW (`05 Cart.pdf`)
// ============================================================================
export const CustomerCartView: React.FC = () => {
  const {
    cart,
    menuItems,
    updateCartQuantity,
    setCustomerScreen,
    evaluateCurrentCart,
    quickAddProductToCart,
  } = useStore();
  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const loyalty = evaluateCurrentCart(subtotal);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl sm:text-4xl font-black">Your cart</h1>

      {cart.length === 0 ? (
        <div className="rounded-3xl bd-card p-12 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bd-inset flex items-center justify-center mx-auto">
            <ShoppingBag className="w-6 h-6 bd-text-muted" />
          </div>
          <h3 className="font-display text-xl font-bold">Your cart is empty</h3>
          <p className="text-sm bd-text-muted max-w-sm mx-auto">
            Customize a Juts (16 oz) or Daks (22 oz) drink, frappe, snack, or rice meal from our
            menu.
          </p>
          <button
            type="button"
            onClick={() => setCustomerScreen('catalog')}
            className="px-6 py-3 rounded-full bd-btn-primary text-sm cursor-pointer"
          >
            Browse Menu
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Cart Items (~66%) */}
          <div className="lg:col-span-8 space-y-3.5">
            {cart.map((item) => {
              const menuObj = MENU_ITEMS.find((m) => m.id === item.menuItemId);
              const detailParts = [
                item.selectedSize.label,
                `₱${item.unitPrice} each`,
                item.drinkBase,
                item.sugarLevel ? `${item.sugarLevel} sugar` : null,
                item.iceLevel,
                item.fryFlavor,
                item.addOns.length > 0 ? `+${item.addOns.map((a) => a.name).join(', ')}` : null,
              ].filter(Boolean);

              return (
                <div
                  key={item.cartItemId}
                  className="rounded-[20px] bd-card p-4 sm:p-5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    {menuObj && <DrinkArt visual={menuObj.visual} size="md" />}
                    <div className="space-y-2 min-w-0">
                      <div>
                        <h3 className="font-display font-bold text-base sm:text-lg leading-snug">
                          {item.name}
                        </h3>
                        <p className="text-xs sm:text-sm bd-text-muted mt-0.5">
                          {detailParts.join(' · ')}
                        </p>
                      </div>

                      <div className="inline-flex items-center gap-3 px-3 py-1 rounded-full bd-inset">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.cartItemId, -1)}
                          className="w-5 h-5 flex items-center justify-center bd-text-muted hover:text-amber-500 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono-num text-xs font-bold w-4 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.cartItemId, 1)}
                          className="w-5 h-5 flex items-center justify-center bd-text-muted hover:text-amber-500 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <span className="font-mono-num font-bold text-base sm:text-lg self-end shrink-0">
                    ₱{item.unitPrice * item.quantity}
                  </span>
                </div>
              );
            })}

            {/* Precomputed Apriori Smart Bundle Upsell Strip */}
            {loyalty.upsellSuggestions.length > 0 && (
              <div className="rounded-[20px] bd-card p-4 sm:p-5 space-y-3 border-amber-400/35">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                    <h3 className="font-display font-extrabold text-sm sm:text-base">
                      Frequently paired · Unlock bigger bundle bonus
                    </h3>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono-num font-bold bd-badge-amber">
                    Precomputed Apriori
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {loyalty.upsellSuggestions.map((sug) => {
                    const missingId = sug.missingProductIds[0];
                    const missingItem = menuItems.find((m) => m.id === missingId);
                    if (!missingItem) return null;
                    const basePrice = missingItem.sizes[0]?.price ?? 0;

                    return (
                      <div
                        key={sug.rule.ruleId}
                        className="rounded-2xl bd-inset p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <DrinkArt visual={missingItem.visual} size="sm" />
                          <div className="min-w-0">
                            <p className="font-bold text-xs sm:text-sm truncate">
                              {missingItem.name}
                            </p>
                            <p className="text-[11px] bd-text-muted">
                              ₱{basePrice} · {(sug.rule.confidence * 100).toFixed(0)}% pair rate ·
                              Lift {sug.rule.lift.toFixed(2)}
                            </p>
                            <p className="text-[11px] font-bold text-emerald-500 mt-0.5">
                              Unlock +{sug.projectedBonusPoints} bundle pts
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => quickAddProductToCart(missingItem.id)}
                          className="shrink-0 px-3 py-2 rounded-full bd-btn-primary text-xs font-bold cursor-pointer"
                        >
                          + Add
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right Summary Card (~34%) */}
          <div className="lg:col-span-4 rounded-[20px] bd-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between text-base">
              <span>Subtotal</span>
              <span className="font-mono-num font-extrabold">₱{subtotal}</span>
            </div>

            <div className="rounded-2xl bd-inset p-3.5 space-y-2 text-xs sm:text-sm">
              <div className="flex items-center justify-between">
                <span className="bd-text-muted">Base points (1 pt / ₱10)</span>
                <span className="font-mono-num font-bold">+{loyalty.basePoints}</span>
              </div>

              {loyalty.matchedRule && loyalty.cappedDynamicBonus > 0 ? (
                <div className="space-y-1 pt-1.5 border-t bd-divider">
                  <div className="flex items-center justify-between text-emerald-500 font-bold">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>Bundle bonus (#{loyalty.matchedRule.ruleId})</span>
                    </span>
                    <span className="font-mono-num">+{loyalty.cappedDynamicBonus}</span>
                  </div>
                  <p className="text-[11px] bd-text-muted leading-snug">
                    {formatRuleLabel(loyalty.matchedRule, menuItems)} · Lift{' '}
                    {loyalty.matchedRule.lift.toFixed(2)} · {loyalty.matchedRule.multiplier.toFixed(2)}×
                  </p>
                  {loyalty.wasGuardrailCapped && (
                    <p className="text-[11px] text-amber-500 font-medium flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 shrink-0" />
                      <span>
                        Bounded at +{loyalty.effectiveCap} pts (
                        {Math.round(loyalty.oilCapMultiplier * 100)}% macro fuel guardrail)
                      </span>
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-[11px] bd-text-muted pt-1 border-t bd-divider">
                  Pair popular drinks &amp; meals to unlock automatic Apriori bundle bonus points!
                </p>
              )}

              <div className="flex items-center justify-between pt-1.5 border-t bd-divider font-bold text-sm">
                <span>Points you will earn</span>
                <span className="font-mono-num text-amber-500">
                  +{loyalty.finalLoyaltyAward} pts
                </span>
              </div>
            </div>

            <p className="text-xs bd-text-muted">Delivery fee is added at check out.</p>
            <button
              type="button"
              onClick={() => setCustomerScreen('checkout')}
              className="w-full py-3.5 rounded-full bd-btn-primary text-sm cursor-pointer"
            >
              Go to check out
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 06 CHECK OUT VIEW (`06 Check out.pdf`)
// ============================================================================
export const CustomerCheckoutView: React.FC = () => {
  const {
    cart,
    menuItems,
    branches,
    selectedBranchId,
    setSelectedBranchId,
    customerProfile,
    customerPoints,
    evaluateCurrentCart,
    quickAddProductToCart,
    placeOrder,
    setCustomerScreen,
  } = useStore();

  const [mode, setMode] = useState<FulfillmentType>('delivery');
  const [address, setAddress] = useState(customerProfile.address);
  const [riderNote, setRiderNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('gcash');
  const [usePoints, setUsePoints] = useState(false);

  const selectedBranch =
    branches.find((b) => b.id === selectedBranchId) || branches[0];
  const subtotal = cart.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const deliveryFee = mode === 'delivery' ? selectedBranch.deliveryFee : 0;
  const discount = usePoints && customerPoints >= 300 ? 30 : 0;
  const total = Math.max(0, subtotal + deliveryFee - discount);
  const loyalty = evaluateCurrentCart(total);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    placeOrder({
      customerName: customerProfile.name,
      customerPhone: customerProfile.phone,
      fulfillmentType: mode,
      branchId: selectedBranch.id,
      deliveryAddress: mode === 'delivery' ? address : undefined,
      riderNote: mode === 'delivery' ? riderNote : undefined,
      paymentMethod,
      usePointsDiscount: usePoints,
    });
    setCustomerScreen(mode === 'delivery' ? 'delivery' : 'pickup');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <h1 className="font-display text-3xl sm:text-4xl font-black">Check out</h1>

      {/* Delivery vs Pick up Pills */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => setMode('delivery')}
          className={`px-5 py-2 rounded-full text-sm cursor-pointer ${
            mode === 'delivery' ? 'bd-pill-active' : 'bd-pill'
          }`}
        >
          Delivery
        </button>
        <button
          type="button"
          onClick={() => setMode('pickup')}
          className={`px-5 py-2 rounded-full text-sm cursor-pointer ${
            mode === 'pickup' ? 'bd-pill-active' : 'bd-pill'
          }`}
        >
          Pick up
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Stacked Form Cards (~65%) */}
        <div className="lg:col-span-8 space-y-4">
          {mode === 'delivery' ? (
            <div className="rounded-[20px] bd-card p-5 sm:p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold bd-text-muted block">
                  Delivery address
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bd-input rounded-xl px-4 py-3 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold bd-text-muted block">
                  Note for the rider
                </label>
                <input
                  type="text"
                  value={riderNote}
                  onChange={(e) => setRiderNote(e.target.value)}
                  placeholder="Gate color, landmark, floor"
                  className="w-full bd-input rounded-xl px-4 py-3 text-sm"
                />
              </div>

              <p className="text-xs bd-text-muted">Estimated arrival 35 to 45 minutes</p>
            </div>
          ) : (
            <div className="rounded-[20px] bd-card p-5 sm:p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold bd-text-muted block">Pick up branch</label>
                <select
                  value={selectedBranchId}
                  onChange={(e) => setSelectedBranchId(e.target.value)}
                  className="w-full bd-input rounded-xl px-4 py-3 text-sm"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} — {b.address}
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-xs bd-text-muted">
                Ready for counter pick up in about 15 minutes · Show your BD order code.
              </p>
            </div>
          )}

          {/* Payment & Points Card */}
          <div className="rounded-[20px] bd-card p-5 sm:p-6 space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold bd-text-muted block">Payment</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full bd-input rounded-xl px-4 py-3 text-sm"
              >
                <option value="gcash">GCash</option>
                <option value="maya">Maya</option>
                <option value="cash">Cash</option>
                <option value="card">Card</option>
              </select>
            </div>

            <label className="inline-flex items-center gap-2.5 text-sm cursor-pointer select-none">
              <input
                type="checkbox"
                checked={usePoints}
                disabled={customerPoints < 300}
                onChange={(e) => setUsePoints(e.target.checked)}
                className="w-4 h-4 accent-amber-400 rounded"
              />
              <span>
                Use 300 Big D. Points for ₱30 off{' '}
                {customerPoints < 300 && (
                  <span className="text-xs bd-text-muted">({customerPoints} available)</span>
                )}
              </span>
            </label>
          </div>
        </div>

        {/* Right Order Summary Card (~35%) */}
        <div className="lg:col-span-4 rounded-[20px] bd-card p-5 sm:p-6 space-y-4">
          <h3 className="font-display text-lg font-extrabold">Order summary</h3>

          <div className="space-y-2.5 text-sm">
            {cart.map((it) => (
              <div key={it.cartItemId} className="flex items-start justify-between gap-2">
                <span className="bd-text-muted">
                  {it.quantity} × {it.name} ({it.selectedSize.label})
                </span>
                <span className="font-mono-num font-semibold shrink-0">
                  ₱{it.unitPrice * it.quantity}
                </span>
              </div>
            ))}

            <div className="pt-2 border-t bd-divider flex justify-between">
              <span className="bd-text-muted">Subtotal</span>
              <span className="font-mono-num">₱{subtotal}</span>
            </div>

            {mode === 'delivery' && (
              <div className="flex justify-between">
                <span className="bd-text-muted">Delivery fee</span>
                <span className="font-mono-num">₱{deliveryFee}</span>
              </div>
            )}

            {discount > 0 && (
              <div className="flex justify-between text-emerald-500 font-semibold">
                <span>Big D. Points discount</span>
                <span className="font-mono-num">−₱{discount}</span>
              </div>
            )}

            <div className="pt-2 border-t bd-divider flex justify-between items-baseline text-lg font-extrabold">
              <span>Total</span>
              <span className="font-mono-num">₱{total}</span>
            </div>
          </div>

          {/* Precomputed Dynamic Loyalty Award Breakdown (No sync Apriori!) */}
          <div className="rounded-2xl bd-inset p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between font-semibold">
              <span className="bd-text-muted">Base loyalty earn</span>
              <span className="font-mono-num">+{loyalty.basePoints} pts</span>
            </div>

            {loyalty.matchedRule && loyalty.cappedDynamicBonus > 0 && (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-emerald-500 font-bold">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Apriori Bundle #{loyalty.matchedRule.ruleId}</span>
                  </span>
                  <span className="font-mono-num">+{loyalty.cappedDynamicBonus} pts</span>
                </div>
                <p className="text-[11px] bd-text-muted">
                  {formatRuleLabel(loyalty.matchedRule, menuItems)}
                </p>
                {loyalty.oilCapMultiplier < 1 && (
                  <p className="text-[11px] text-amber-500">
                    Macro fuel cap active: max +{loyalty.effectiveCap} bonus pts (
                    {Math.round(loyalty.oilCapMultiplier * 100)}%)
                  </p>
                )}
              </div>
            )}

            <div className="pt-1.5 border-t bd-divider flex items-center justify-between font-bold text-sm">
              <span>Total Big D. Points awarded</span>
              <span className="font-mono-num text-amber-500">
                +{loyalty.finalLoyaltyAward} pts
              </span>
            </div>
          </div>

          {loyalty.upsellSuggestions[0] && (() => {
            const sug = loyalty.upsellSuggestions[0];
            const missingItem = menuItems.find((m) => m.id === sug.missingProductIds[0]);
            if (!missingItem) return null;
            return (
              <div className="rounded-2xl border border-dashed border-amber-400/50 bg-amber-400/8 p-3 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <p className="font-bold truncate">
                    Add {missingItem.name} (+₱{missingItem.sizes[0]?.price ?? 0})
                  </p>
                  <p className="text-[11px] bd-text-muted">
                    Upgrades bundle bonus to +{sug.projectedBonusPoints} pts
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => quickAddProductToCart(missingItem.id)}
                  className="shrink-0 px-3 py-1.5 rounded-full bd-btn-primary text-xs font-bold cursor-pointer"
                >
                  + Add
                </button>
              </div>
            );
          })()}

          <button
            type="submit"
            disabled={cart.length === 0}
            className="w-full py-3.5 rounded-full bd-btn-primary text-sm cursor-pointer"
          >
            Place order
          </button>
        </div>
      </div>
    </form>
  );
};

// ============================================================================
// 07 DELIVERY & 08 PICK UP TRACKER (`07 Delivery.pdf` & `08 Pick up.pdf`)
// ============================================================================
export const CustomerOrderTrackView: React.FC = () => {
  const {
    customerScreen,
    setCustomerScreen,
    orders,
    trackedOrderId,
    branches,
    customerProfile,
  } = useStore();

  const isPickupView = customerScreen === 'pickup';
  const clock = useLiveClock();
  const order = orders.find((o) => o.id === trackedOrderId) || orders[0];
  const branch =
    branches.find((b) => b.id === order?.branchId) || branches[0];

  const createdDate = order ? new Date(order.createdAt) : clock.now;
  const placedTimeStr = formatManilaTime(createdDate, false);
  const readyEtaStr = formatManilaTime(
    new Date(createdDate.getTime() + 15 * 60 * 1000),
    false
  );
  const deliveryEtaStr = formatManilaTime(
    new Date(createdDate.getTime() + 35 * 60 * 1000),
    false
  );

  const getStepState = (idx: number): 'done' | 'active' | 'upcoming' => {
    const st = order?.status || 'preparing';
    const currentIdx =
      st === 'pending'
        ? 0
        : st === 'preparing'
        ? 1
        : st === 'ready' || st === 'out-for-delivery'
        ? 2
        : 3;
    if (idx < currentIdx) return 'done';
    if (idx === currentIdx) return 'active';
    return 'upcoming';
  };

  const deliverySteps = [
    { title: 'Order placed', desc: placedTimeStr },
    { title: 'Preparing your order', desc: `Baristas & kitchen at ${branch.shortName} are preparing` },
    { title: 'Out for delivery', desc: 'Rider picks up when ready' },
    { title: 'Delivered', desc: `Estimated ${deliveryEtaStr}` },
  ];

  const pickupSteps = [
    { title: 'Order placed', desc: placedTimeStr },
    { title: 'Preparing your order', desc: 'Ready in about 15 minutes' },
    { title: 'Ready for pick up', desc: 'We will notify you' },
    { title: 'Collected', desc: 'Show your code at the counter' },
  ];

  const steps = isPickupView ? pickupSteps : deliverySteps;

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-black">
            Delivery &amp; pick up
          </h1>
          <p className="text-sm bd-text-muted mt-1">
            Order {order?.id || 'BD-2041'} · Live PHT {clock.formattedTime}
          </p>
          {order?.earnedBonusPoints && order.earnedBonusPoints > 0 ? (
            <div className="mt-2 inline-flex flex-wrap items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bd-badge-emerald">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>
                +{order.earnedBasePoints ?? 0} base +{order.earnedBonusPoints} Apriori bundle pts
                credited ({order.matchedRuleSummary || `Rule #${order.matchedRuleId}`})
              </span>
            </div>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCustomerScreen('delivery')}
            className={`px-5 py-2 rounded-full text-sm cursor-pointer ${
              !isPickupView ? 'bd-pill-active' : 'bd-pill'
            }`}
          >
            Delivery
          </button>
          <button
            type="button"
            onClick={() => setCustomerScreen('pickup')}
            className={`px-5 py-2 rounded-full text-sm cursor-pointer ${
              isPickupView ? 'bd-pill-active' : 'bd-pill'
            }`}
          >
            Pick up
          </button>
        </div>
      </div>

      {/* 2-Column Status Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {!isPickupView ? (
          /* 07 Delivery Card 1 */
          <div className="rounded-[20px] bd-card p-6 space-y-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
                ESTIMATED ARRIVAL
              </p>
              <p className="font-display text-4xl font-black mt-1">{deliveryEtaStr}</p>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-500 font-bold text-xs flex items-center justify-center">
                  JD
                </div>
                <div>
                  <p className="font-bold text-sm">{order?.riderName || 'Jun Dizon'}</p>
                  <p className="text-xs bd-text-muted">Your rider · Motorcycle</p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bd-badge-emerald">
                On the way soon
              </span>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
                DELIVERING TO
              </p>
              <p className="text-sm font-medium mt-1">
                {order?.deliveryAddress || customerProfile.address}
              </p>
            </div>
          </div>
        ) : (
          /* 08 Pick up Card 1 */
          <div className="rounded-[20px] bd-card p-6 space-y-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
                PICK UP CODE
              </p>
              <p className="font-display text-4xl font-black mt-1">
                {order?.id || 'BD-2041'}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
                PICK UP AT
              </p>
              <h3 className="font-display text-xl font-extrabold mt-1">{branch.name}</h3>
              <p className="text-xs sm:text-sm bd-text-muted mt-1">{branch.address}</p>
              <p className="text-xs sm:text-sm bd-text-muted">{branch.hours}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bd-badge-amber">
                Ready around {readyEtaStr}
              </span>
              <a
                href={getGoogleMapsDirectionsUrl(branch.lat, branch.lng, branch.address)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bd-pill"
              >
                <Navigation className="w-3 h-3 text-amber-500" />
                <span>Google Maps</span>
              </a>
            </div>
          </div>
        )}

        {/* Order Status 4-Step Vertical Stepper Card */}
        <div className="rounded-[20px] bd-card p-6 space-y-4">
          <h3 className="font-display text-lg font-extrabold">Order status</h3>

          <div className="space-y-4">
            {steps.map((step, idx) => {
              const state = getStepState(idx);
              return (
                <div key={step.title} className="flex items-start gap-3.5">
                  <span
                    className={`w-5 h-5 rounded-full mt-0.5 shrink-0 ${
                      state === 'done'
                        ? 'bg-emerald-500'
                        : state === 'active'
                        ? 'bg-amber-400'
                        : 'border border-[var(--bd-border-strong)] bg-transparent'
                    }`}
                  />
                  <div>
                    <p className="font-bold text-sm">{step.title}</p>
                    <p className="text-xs bd-text-muted mt-0.5">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Hub Map Preview */}
      <GoogleMapEmbed branch={branch} heightClass="h-64 sm:h-72" />
    </div>
  );
};

function branchStatusBadgeStyle(status: BranchInfo['status']): string {
  if (status === 'Closed now') return 'bd-badge-rose';
  if (status === 'Opening Soon') return 'bd-badge-amber';
  return 'bd-badge-emerald';
}

// ============================================================================
// 09 STORE LOCATOR VIEW (`09 Store locator.pdf` + Live Google Maps + 4 Real Hubs)
// ============================================================================
export const CustomerStoresView: React.FC = () => {
  const {
    branches,
    selectedBranchId,
    setSelectedBranchId,
    locatingUser,
    requestUserLocation,
    userCoords,
    setCustomerScreen,
  } = useStore();

  const activeBranch =
    branches.find((b) => b.id === selectedBranchId) || branches[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-black">Store locator</h1>
          <p className="text-sm bd-text-muted mt-1">
            Four official Big D. Coffee &amp; Tea Hub locations in Laguna &amp; Taguig. Select a
            branch to view on Google Maps.
          </p>
        </div>

        <button
          type="button"
          onClick={requestUserLocation}
          disabled={locatingUser}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-full bd-btn-secondary text-xs sm:text-sm cursor-pointer"
        >
          <Crosshair className="w-4 h-4 text-amber-500" />
          <span>
            {locatingUser
              ? 'Finding your GPS...'
              : userCoords
              ? 'GPS Distances Active'
              : 'Use my location'}
          </span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Live Interactive Google Maps Embed (~58%) */}
        <div className="lg:col-span-7 space-y-3">
          <GoogleMapEmbed branch={activeBranch} heightClass="h-80 sm:h-[520px]" />
        </div>

        {/* Right 4 Official Real Branch Cards + Actions (~42%) */}
        <div className="lg:col-span-5 space-y-3">
          {branches.map((b) => {
            const selected = b.id === selectedBranchId;
            return (
              <div
                key={b.id}
                onClick={() => setSelectedBranchId(b.id)}
                className={`rounded-[18px] p-4 transition-all cursor-pointer ${
                  selected
                    ? 'bd-card !border-[1.5px] !border-amber-400 shadow-md'
                    : 'bd-card hover:border-amber-400/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display font-bold text-sm sm:text-base leading-snug">
                    {b.name}
                  </h3>
                  <span
                    className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${branchStatusBadgeStyle(
                      b.status
                    )}`}
                  >
                    {b.status}
                  </span>
                </div>

                <p className="text-xs bd-text-muted mt-1">
                  {b.shopType} · {b.socialProof} · {b.distanceMi} mi ({b.distanceKm} km)
                </p>

                <p className="text-xs sm:text-sm mt-1.5 leading-relaxed">{b.address}</p>

                <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t bd-divider text-xs">
                  <span className="bd-text-muted">{b.hours}</span>
                  <a
                    href={getGoogleMapsDirectionsUrl(b.lat, b.lng, b.address)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="font-bold text-amber-500 hover:underline inline-flex items-center gap-1"
                  >
                    <span>Directions</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            );
          })}

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              disabled={activeBranch.status === 'Closed now'}
              onClick={() => setCustomerScreen('catalog')}
              className="px-5 py-3 rounded-full bd-btn-primary text-xs sm:text-sm cursor-pointer"
            >
              {activeBranch.status === 'Closed now'
                ? `${activeBranch.shortName} is Closed now`
                : `Order from ${activeBranch.shortName}`}
            </button>
            <button
              type="button"
              onClick={() => setCustomerScreen('contact')}
              className="px-5 py-3 rounded-full bd-btn-secondary text-xs sm:text-sm cursor-pointer"
            >
              <span className="sm:hidden">Contact</span>
              <span className="hidden sm:inline">Contact branch</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 10 BIG D. POINTS LOYALTY VIEW
// ============================================================================
export const CustomerPointsView: React.FC = () => {
  const {
    customerPoints,
    pointsLedger,
    rewards,
    redeemReward,
    activeAssociationRules,
    menuItems,
    latestOilTick,
    globalMaxBonusCap,
    quickAddProductToCart,
    setCustomerScreen,
  } = useStore();
  const pointsToGold = Math.max(0, 1500 - customerPoints);
  const progressPct = Math.min(100, Math.round((customerPoints / 1500) * 100));

  const visibleRewards = rewards.filter((r) => r.active).slice(0, 4);
  const featuredBundleRules = activeAssociationRules
    .filter((r) => r.isActive && r.changeStatus !== 'dropped')
    .sort((a, b) => b.lift - a.lift)
    .slice(0, 3);
  const effectiveBonusCap = Math.floor(globalMaxBonusCap * latestOilTick.bonusCapMultiplier);

  return (
    <div className="space-y-7">
      <h1 className="font-display text-3xl sm:text-4xl font-black">Big D. Points</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* VIP Dark Balance Card */}
        <div className="rounded-[20px] bd-vip-card p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">
              YOUR BALANCE
            </p>
            <p className="font-display text-5xl font-black text-white">
              {customerPoints.toLocaleString()}
            </p>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
              {customerPoints >= 1500 ? 'Gold Cup tier' : 'Brewer tier'}
            </span>
          </div>

          <div className="space-y-2">
            <div className="h-2.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-amber-400 rounded-full transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="text-xs text-zinc-300">
              {pointsToGold > 0 ? `${pointsToGold} points to Gold Cup.` : 'Gold Cup active!'} You
              earn 1 point for every ₱10 spent.
            </p>
          </div>
        </div>

        {/* Recent Activity Card */}
        <div className="rounded-[20px] bd-card p-6 space-y-3.5">
          <h3 className="font-display text-lg font-extrabold">Recent activity</h3>
          <div className="space-y-2.5 text-sm">
            {pointsLedger.slice(0, 5).map((entry) => (
              <div key={entry.id} className="flex items-center justify-between gap-2">
                <span className="truncate">{entry.event}</span>
                <span
                  className={`font-mono-num font-bold shrink-0 ${
                    entry.pointsDelta >= 0 ? 'text-emerald-500' : 'text-rose-500'
                  }`}
                >
                  {entry.pointsDelta >= 0 ? `+${entry.pointsDelta}` : `−${Math.abs(entry.pointsDelta)}`}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Rewards Grid (4 cols on Web, 2x2 on Mobile) */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-extrabold">Rewards</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {visibleRewards.map((rw) => (
            <div
              key={rw.id}
              className="rounded-[20px] bd-card p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <h3 className="font-display font-bold text-base leading-snug">{rw.title}</h3>
                <p className="text-xs bd-text-muted mt-1">{rw.pointsCost} points</p>
              </div>
              <button
                type="button"
                onClick={() => redeemReward(rw)}
                className="w-full py-2.5 rounded-full bd-btn-primary text-xs sm:text-sm cursor-pointer"
              >
                Redeem
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Active Apriori Bundle Boosters */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-extrabold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <span>Today&apos;s Bundle Point Boosters</span>
            </h2>
            <p className="text-xs sm:text-sm bd-text-muted mt-0.5">
              Discovered daily from real Big D. baskets · Current max bonus cap: +{effectiveBonusCap} pts/order
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {featuredBundleRules.map((rule) => {
            const allSkus = [...rule.antecedentIds, ...rule.consequentIds];
            return (
              <div
                key={rule.ruleId}
                className="rounded-[20px] bd-card p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono-num font-bold bd-badge-amber">
                      +{rule.bonusPoints} pts · {rule.multiplier.toFixed(2)}×
                    </span>
                    <span className="text-[11px] font-mono-num bd-text-muted">
                      Lift {rule.lift.toFixed(2)}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base leading-snug">
                    {formatRuleLabel(rule, menuItems)}
                  </h3>
                  <p className="text-xs bd-text-muted">
                    Order these together in one basket to automatically trigger bonus Big D. Points
                    at checkout.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    allSkus.forEach((sku) => quickAddProductToCart(sku));
                    setCustomerScreen('cart');
                  }}
                  className="w-full py-2.5 rounded-full bd-btn-secondary text-xs sm:text-sm cursor-pointer"
                >
                  Add bundle to cart
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

// ============================================================================
// 11 ACCOUNT VIEW (`11 Account.pdf`)
// ============================================================================
export const CustomerAccountView: React.FC = () => {
  const {
    customerProfile,
    updateCustomerProfile,
    customerPoints,
    orders,
    setTrackedOrderId,
    setCustomerScreen,
    logoutToAuth,
  } = useStore();

  const [name, setName] = useState(customerProfile.name);
  const [email, setEmail] = useState(customerProfile.email);
  const [phone, setPhone] = useState(customerProfile.phone);
  const [address, setAddress] = useState(customerProfile.address);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCustomerProfile({ name, email, phone, address });
  };

  return (
    <div className="space-y-6">
      {/* Identity Header */}
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-500 font-display font-black text-xl flex items-center justify-center">
          {customerProfile.initials}
        </div>
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-black">
            {customerProfile.name}
          </h1>
          <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-bold bd-badge-emerald">
            Customer
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left Profile Form Card */}
        <form onSubmit={handleSave} className="rounded-[20px] bd-card p-6 space-y-4">
          <h2 className="font-display text-lg font-extrabold">Profile</h2>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold bd-text-muted block">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bd-input rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold bd-text-muted block">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bd-input rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold bd-text-muted block">Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bd-input rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold bd-text-muted block">Saved address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full bd-input rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            className="px-6 py-3 rounded-full bd-btn-primary text-sm cursor-pointer"
          >
            Save changes
          </button>
        </form>

        {/* Right Stack: Compact Points + Past Orders + Log out */}
        <div className="space-y-4">
          <div className="rounded-[20px] bd-card p-5 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
                BIG D. POINTS
              </p>
              <p className="font-display text-2xl font-black mt-0.5">
                {customerPoints.toLocaleString()}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCustomerScreen('points')}
              className="px-5 py-2 rounded-full bd-btn-secondary text-xs sm:text-sm cursor-pointer"
            >
              View
            </button>
          </div>

          <div className="rounded-[20px] bd-card p-6 space-y-4">
            <h2 className="font-display text-lg font-extrabold">Past orders</h2>
            <div className="space-y-3.5">
              {orders.slice(0, 3).map((ord) => {
                const isLive =
                  ord.status === 'pending' ||
                  ord.status === 'preparing' ||
                  ord.status === 'ready' ||
                  ord.status === 'out-for-delivery';
                return (
                  <div key={ord.id} className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-sm">{ord.id} · Today</p>
                      <p className="text-xs bd-text-muted font-mono-num">₱{ord.total}</p>
                    </div>
                    {isLive ? (
                      <button
                        type="button"
                        onClick={() => {
                          setTrackedOrderId(ord.id);
                          setCustomerScreen(
                            ord.fulfillmentType === 'delivery' ? 'delivery' : 'pickup'
                          );
                        }}
                        className="px-4 py-1.5 rounded-full bd-btn-secondary text-xs cursor-pointer"
                      >
                        Track
                      </button>
                    ) : (
                      <span className="px-3 py-1 rounded-full text-xs font-bold bd-badge-emerald">
                        {ord.fulfillmentType === 'delivery' ? 'Delivered' : 'Picked up'}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => logoutToAuth('customer')}
            className="w-full py-3.5 rounded-full bd-btn-secondary text-sm font-bold cursor-pointer"
          >
            Log out
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 12 CONTACT US VIEW (`12 Contact us.pdf`)
// ============================================================================
export const CustomerContactView: React.FC = () => {
  const { customerProfile, branches, selectedBranchId, setCustomerScreen, pushToast } =
    useStore();

  const [name, setName] = useState(customerProfile.name);
  const [email, setEmail] = useState(customerProfile.email);
  const [topic, setTopic] = useState('Order help');
  const [message, setMessage] = useState('');

  const branch =
    branches.find((b) => b.id === selectedBranchId) || branches[0];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    pushToast({
      title: 'Message Sent to Big D. Care!',
      subtitle: 'Our team replies within 24 hours.',
      tone: 'emerald',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-black">Contact us</h1>
        <p className="text-sm bd-text-muted mt-1">
          Questions about an order, catering, or a Big D. branch? We reply within a day.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Contact Form (~66%) */}
        <form
          onSubmit={handleSend}
          className="lg:col-span-8 rounded-[20px] bd-card p-6 space-y-4"
        >
          <div className="space-y-1.5">
            <label className="text-xs font-semibold bd-text-muted block">Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bd-input rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold bd-text-muted block">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bd-input rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold bd-text-muted block">Topic</label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full bd-input rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold bd-text-muted block">Message</label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How can we help?"
              className="w-full bd-input rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            className="px-6 py-3 rounded-full bd-btn-primary text-sm cursor-pointer"
          >
            Send message
          </button>
        </form>

        {/* Right Customer Care + Branch Info Cards (~34%) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-[20px] bd-card p-5 space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
              CUSTOMER CARE
            </p>
            <p className="font-semibold text-sm">hello@bigdhub.cafe</p>
            <p className="font-mono-num text-sm">0917 888 2443</p>
            <p className="text-xs bd-text-muted pt-0.5">Daily, 7:00 AM to 10:00 PM</p>
          </div>

          <div className="rounded-[20px] bd-card p-5 space-y-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest bd-text-muted">
                {branch.name.toUpperCase()}
              </p>
              <p className="text-sm font-medium mt-1">{branch.address}</p>
              <p className="text-xs bd-text-muted mt-1">{branch.hours}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCustomerScreen('stores')}
                className="px-4 py-2 rounded-full bd-btn-secondary text-xs sm:text-sm cursor-pointer"
              >
                Open store locator
              </button>
              <a
                href={getGoogleMapsSearchUrl(branch.name, branch.address)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bd-pill text-xs font-bold text-amber-500"
              >
                <span>Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
