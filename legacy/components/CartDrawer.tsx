import React, { useState } from 'react';
import {
  X,
  Trash2,
  Minus,
  Plus,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Utensils,
  Store,
  Bike,
  Wallet,
  Smartphone,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { FulfillmentType, Order, PaymentMethod } from '../types/menu';

interface CartDrawerProps {
  onNavigateToTracker: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onNavigateToTracker }) => {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    placeOrder,
  } = useStore();

  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>('dine-in');
  const [tableNumber, setTableNumber] = useState<string>('1');
  const [deliveryAddress, setDeliveryAddress] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [paymentRef, setPaymentRef] = useState<string>('');
  const [formError, setFormError] = useState<string>('');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  if (!isCartOpen) return null;

  const subtotal = cart.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const deliveryFee = fulfillmentType === 'delivery' ? 45 : 0;
  const grandTotal = subtotal + deliveryFee;

  const closeDrawer = () => {
    setIsCartOpen(false);
    setTimeout(() => {
      if (step === 'confirmed') setStep('cart');
      setFormError('');
    }, 200);
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setFormError('Please enter your name for the cup / order callout.');
      return;
    }
    if (fulfillmentType === 'delivery' && !deliveryAddress.trim()) {
      setFormError('Please provide your delivery address / landmark.');
      return;
    }
    if ((paymentMethod === 'gcash' || paymentMethod === 'maya') && !paymentRef.trim()) {
      setFormError(`Please enter last 4–6 digits of your ${paymentMethod.toUpperCase()} reference.`);
      return;
    }

    setFormError('');
    const created = placeOrder({
      customerName,
      customerPhone,
      fulfillmentType,
      tableNumber: fulfillmentType === 'dine-in' ? tableNumber : undefined,
      deliveryAddress: fulfillmentType === 'delivery' ? deliveryAddress : undefined,
      paymentMethod,
      paymentRef: paymentMethod !== 'cash' ? paymentRef : undefined,
    });
    setPlacedOrder(created);
    setStep('confirmed');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      onClick={closeDrawer}
    >
      <div
        className="w-full max-w-md bg-[#131317] border-l border-white/15 h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-zinc-950/75">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                onClick={() => {
                  setStep('cart');
                  setFormError('');
                }}
                className="p-1.5 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-300 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <ShoppingBag className="w-5 h-5 text-amber-400" />
            <h2 className="font-display text-lg font-extrabold text-white">
              {step === 'cart' && 'Your BIG D. Tray'}
              {step === 'checkout' && 'Checkout Details'}
              {step === 'confirmed' && 'Ticket Confirmed!'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {step === 'cart' && cart.length > 0 && (
              <button
                onClick={clearCart}
                className="text-xs text-zinc-400 hover:text-rose-400 px-2 py-1 cursor-pointer"
              >
                Clear
              </button>
            )}
            <button
              onClick={closeDrawer}
              className="p-2 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* STEP 1: CART ITEMS */}
        {step === 'cart' && (
          <>
            {cart.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-zinc-900 border border-white/10 flex items-center justify-center mb-4">
                  <ShoppingBag className="w-7 h-7 text-zinc-500" />
                </div>
                <h3 className="font-display text-xl font-bold text-white mb-1.5">
                  Your tray is empty
                </h3>
                <p className="text-zinc-400 text-sm mb-6 max-w-xs">
                  Pick a Juts or Daks milk tea, espresso extraction, or snack to get started!
                </p>
                <button
                  onClick={closeDrawer}
                  className="bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold text-sm px-6 py-3 rounded-full cursor-pointer"
                >
                  Browse Menu
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
                  {cart.map((item) => {
                    const specs = [
                      item.selectedSize.label,
                      item.drinkBase,
                      item.sugarLevel ? `${item.sugarLevel} Sugar` : null,
                      item.iceLevel,
                      item.fryFlavor ? `Flavor: ${item.fryFlavor}` : null,
                      item.sauceChoice ? `Sauce: ${item.sauceChoice}` : null,
                    ].filter(Boolean);

                    return (
                      <div
                        key={item.cartItemId}
                        className="rounded-2xl bg-zinc-900/80 border border-white/10 p-3.5 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-display font-bold text-white text-base leading-snug">
                              {item.name}
                            </h4>
                            <p className="text-xs text-zinc-400 mt-0.5">
                              {specs.join(' • ')}
                            </p>
                            {item.addOns.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1.5">
                                {item.addOns.map((a) => (
                                  <span
                                    key={a.id}
                                    className="text-[11px] px-2 py-0.5 rounded-md bg-amber-400/12 text-amber-300 border border-amber-400/25 font-medium"
                                  >
                                    +{a.name} (₱{a.price})
                                  </span>
                                ))}
                              </div>
                            )}
                            {item.notes && (
                              <p className="text-[11px] text-emerald-300 italic mt-1">
                                “{item.notes}”
                              </p>
                            )}
                          </div>

                          <span className="font-mono-num font-bold text-amber-400 text-sm shrink-0">
                            ₱{item.unitPrice * item.quantity}
                          </span>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-white/8">
                          <button
                            onClick={() => removeFromCart(item.cartItemId)}
                            className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-rose-400 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>

                          <div className="flex items-center gap-2 bg-zinc-950 border border-white/10 rounded-full px-1.5 py-0.5">
                            <button
                              onClick={() => updateCartQuantity(item.cartItemId, -1)}
                              className="w-6 h-6 rounded-full flex items-center justify-center text-zinc-300 hover:bg-white/10 cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-5 text-center font-mono-num text-xs font-bold text-white">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateCartQuantity(item.cartItemId, 1)}
                              className="w-6 h-6 rounded-full flex items-center justify-center text-zinc-300 hover:bg-white/10 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Cart Footer */}
                <div className="p-5 border-t border-white/10 bg-zinc-950/90 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400 text-sm">Subtotal</span>
                    <span className="font-mono-num font-extrabold text-xl text-white">
                      ₱{subtotal}
                    </span>
                  </div>
                  <button
                    onClick={() => setStep('checkout')}
                    className="w-full bg-amber-400 hover:bg-amber-300 text-zinc-950 font-display font-extrabold py-3.5 px-6 rounded-full flex items-center justify-center gap-2 shadow-lg shadow-amber-400/20 cursor-pointer"
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </button>
                </div>
              </>
            )}
          </>
        )}

        {/* STEP 2: CHECKOUT FORM */}
        {step === 'checkout' && (
          <form onSubmit={handlePlaceOrder} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Fulfillment Mode */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 block">
                  Order Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'dine-in', label: 'Dine-In', icon: Utensils },
                      { id: 'pickup', label: 'Pickup', icon: Store },
                      { id: 'delivery', label: 'Delivery', icon: Bike },
                    ] as const
                  ).map((mode) => {
                    const Icon = mode.icon;
                    const active = fulfillmentType === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setFulfillmentType(mode.id)}
                        className={`py-3 px-2 rounded-xl border flex flex-col items-center gap-1.5 text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-amber-400/15 border-amber-400 text-amber-300'
                            : 'bg-zinc-900 border-white/10 text-zinc-400 hover:text-white'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{mode.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Conditional Table # or Delivery Address */}
              {fulfillmentType === 'dine-in' && (
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 block">
                    Table Number
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTableNumber(t)}
                        className={`py-2 rounded-lg font-mono-num text-xs font-bold border cursor-pointer ${
                          tableNumber === t
                            ? 'bg-white text-zinc-950 border-white'
                            : 'bg-zinc-900 text-zinc-300 border-white/10'
                        }`}
                      >
                        #{t}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {fulfillmentType === 'delivery' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 block">
                    Delivery Address &amp; Landmark *
                  </label>
                  <textarea
                    rows={2}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Street, Barangay, Building / Gate color..."
                    className="w-full bg-zinc-900 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
              )}

              {/* Customer Info */}
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 block mb-1.5">
                    Name for Cup Callout *
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g., Gwen"
                    className="w-full bg-zinc-900 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 block mb-1.5">
                    Mobile Number (Optional)
                  </label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="09XX-XXX-XXXX"
                    className="w-full bg-zinc-900 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div className="space-y-2.5">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 block">
                  Payment Method
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'cash', label: 'Cash', icon: Wallet },
                      { id: 'gcash', label: 'GCash', icon: Smartphone },
                      { id: 'maya', label: 'Maya', icon: Smartphone },
                    ] as const
                  ).map((pm) => {
                    const Icon = pm.icon;
                    const active = paymentMethod === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`py-2.5 px-3 rounded-xl border flex items-center justify-center gap-1.5 text-xs font-bold transition-all cursor-pointer ${
                          active
                            ? 'bg-amber-400 text-zinc-950 border-amber-400'
                            : 'bg-zinc-900 border-white/10 text-zinc-300'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{pm.label}</span>
                      </button>
                    );
                  })}
                </div>

                {(paymentMethod === 'gcash' || paymentMethod === 'maya') && (
                  <div className="rounded-xl bg-zinc-900/90 border border-amber-400/30 p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-300 font-semibold">
                        Send to BIG D. {paymentMethod.toUpperCase()}:
                      </span>
                      <span className="font-mono-num font-bold text-amber-400">
                        0917-888-2443 (BIG D. HUB)
                      </span>
                    </div>
                    <input
                      type="text"
                      value={paymentRef}
                      onChange={(e) => setPaymentRef(e.target.value)}
                      placeholder={`Enter ${paymentMethod.toUpperCase()} Ref # (last 4–6 digits)`}
                      className="w-full bg-zinc-950 border border-white/15 rounded-lg px-3 py-2 text-xs font-mono-num text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                )}
              </div>

              {formError && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200 font-medium">
                  {formError}
                </div>
              )}
            </div>

            {/* Order Summary Footer */}
            <div className="p-5 border-t border-white/10 bg-zinc-950/95 space-y-3">
              <div className="space-y-1 text-xs text-zinc-400">
                <div className="flex justify-between">
                  <span>Items Subtotal</span>
                  <span className="font-mono-num text-zinc-200">₱{subtotal}</span>
                </div>
                {deliveryFee > 0 && (
                  <div className="flex justify-between">
                    <span>Rider Delivery Fee</span>
                    <span className="font-mono-num text-zinc-200">₱{deliveryFee}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold text-white pt-1.5 border-t border-white/10">
                  <span>Total Payable</span>
                  <span className="font-mono-num text-amber-400">₱{grandTotal}</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-amber-400 hover:bg-amber-300 text-zinc-950 font-display font-extrabold py-3.5 px-6 rounded-full shadow-lg shadow-amber-400/20 transition-all cursor-pointer"
              >
                Place Order • ₱{grandTotal}
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: RECEIPT TICKET CONFIRMATION */}
        {step === 'confirmed' && placedOrder && (
          <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center justify-between text-center">
            <div className="w-full space-y-5 mt-2">
              <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9 text-emerald-400" />
              </div>

              <div>
                <span className="text-xs font-mono-num uppercase tracking-widest text-amber-400 font-bold">
                  Order Ticket Sent
                </span>
                <h3 className="font-display text-3xl font-black text-white mt-1">
                  {placedOrder.id}
                </h3>
                <p className="text-zinc-400 text-sm mt-1">
                  Thanks, <strong className="text-white">{placedOrder.customerName}</strong>! Our
                  baristas have received your order.
                </p>
              </div>

              {/* Receipt Box */}
              <div className="rounded-2xl bg-zinc-900 border border-dashed border-white/20 p-4 text-left space-y-3">
                <div className="flex items-center justify-between text-xs text-zinc-400 pb-2 border-b border-white/10">
                  <span className="uppercase font-semibold">
                    {placedOrder.fulfillmentType}
                    {placedOrder.tableNumber ? ` • Table #${placedOrder.tableNumber}` : ''}
                  </span>
                  <span className="uppercase font-mono-num text-amber-400 font-bold">
                    {placedOrder.paymentMethod}
                  </span>
                </div>

                <div className="space-y-2">
                  {placedOrder.items.map((it) => (
                    <div key={it.cartItemId} className="flex justify-between text-xs gap-2">
                      <span className="text-zinc-200">
                        <strong className="font-mono-num">{it.quantity}×</strong> {it.name} (
                        {it.selectedSize.label})
                      </span>
                      <span className="font-mono-num text-zinc-300 shrink-0">
                        ₱{it.unitPrice * it.quantity}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-center pt-2.5 border-t border-white/10 font-bold text-sm">
                  <span className="text-white">Total</span>
                  <span className="font-mono-num text-amber-400">₱{placedOrder.total}</span>
                </div>
              </div>
            </div>

            <div className="w-full space-y-2.5 pt-6">
              <button
                onClick={() => {
                  closeDrawer();
                  onNavigateToTracker();
                }}
                className="w-full bg-amber-400 hover:bg-amber-300 text-zinc-950 font-display font-extrabold py-3.5 rounded-full cursor-pointer"
              >
                Track Live Order Status
              </button>
              <button
                onClick={() => {
                  setStep('cart');
                  closeDrawer();
                }}
                className="w-full bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-semibold py-3 rounded-full text-sm border border-white/10 cursor-pointer"
              >
                Order More Items
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

