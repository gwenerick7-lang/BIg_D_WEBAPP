import React, { useState } from 'react';
import {
  Clock,
  ChefHat,
  BellRing,
  CheckCircle2,
  XCircle,
  Search,
  UtensilsCrossed,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrderStatus } from '../types/menu';

interface OrderTrackerViewProps {
  onBackToMenu: () => void;
}

const STEPS: { status: OrderStatus; label: string; desc: string; icon: React.FC<{ className?: string }> }[] = [
  { status: 'pending', label: 'Received', desc: 'In barista queue', icon: Clock },
  { status: 'preparing', label: 'Preparing', desc: 'Extracting & shaking', icon: ChefHat },
  { status: 'ready', label: 'Ready!', desc: 'Claim at counter / table', icon: BellRing },
  { status: 'completed', label: 'Served', desc: 'Enjoy your Big D.!', icon: CheckCircle2 },
];

export const OrderTrackerView: React.FC<OrderTrackerViewProps> = ({ onBackToMenu }) => {
  const { orders, myOrderIds } = useStore();
  const [lookupCode, setLookupCode] = useState('');

  const displayedOrders = orders.filter((o) => {
    if (lookupCode.trim()) {
      return o.id.toLowerCase().includes(lookupCode.trim().toLowerCase());
    }
    return myOrderIds.includes(o.id);
  });

  const getStepIndex = (status: OrderStatus) => {
    if (status === 'pending') return 0;
    if (status === 'preparing') return 1;
    if (status === 'ready') return 2;
    if (status === 'completed') return 3;
    return -1;
  };

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <span className="text-xs font-mono-num uppercase tracking-widest text-amber-400 font-bold">
            Real-Time Updates
          </span>
          <h1 className="font-display text-3xl font-black text-white mt-1">
            Live Order Tracker
          </h1>
          <p className="text-zinc-400 text-sm mt-1">
            Watch your drinks and meals move from barista bar to counter in real time.
          </p>
        </div>

        {/* Lookup Any Ticket # */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={lookupCode}
            onChange={(e) => setLookupCode(e.target.value)}
            placeholder="Lookup ticket (e.g. BD-1003)"
            className="w-full bg-zinc-900 border border-white/15 rounded-full pl-9 pr-4 py-2 text-xs font-mono-num text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-400"
          />
        </div>
      </div>

      {displayedOrders.length === 0 ? (
        <div className="rounded-3xl bg-zinc-900/60 border border-white/10 p-12 text-center space-y-4">
          <UtensilsCrossed className="w-10 h-10 text-zinc-500 mx-auto" />
          <h3 className="font-display text-xl font-bold text-white">No tracked orders found</h3>
          <p className="text-zinc-400 text-sm max-w-md mx-auto">
            Place an order from the menu or enter a ticket number like{' '}
            <code className="text-amber-300">BD-1003</code> above to inspect its live status.
          </p>
          <button
            onClick={onBackToMenu}
            className="bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold text-sm px-6 py-3 rounded-full cursor-pointer"
          >
            Order from Menu
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {displayedOrders.map((order) => {
            const currentIdx = getStepIndex(order.status);

            return (
              <div
                key={order.id}
                className="rounded-3xl bg-[#151519] border border-white/12 p-5 sm:p-7 shadow-xl space-y-6"
              >
                {/* Ticket Top Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono-num text-2xl font-extrabold text-amber-400">
                        {order.id}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase bg-white/8 text-zinc-200 border border-white/10">
                        {order.fulfillmentType}
                        {order.tableNumber ? ` • Table #${order.tableNumber}` : ''}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">
                      For <strong className="text-zinc-200">{order.customerName}</strong> • Placed{' '}
                      {new Date(order.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-zinc-400 uppercase">{order.paymentMethod}</p>
                    <p className="font-mono-num text-xl font-extrabold text-white">
                      ₱{order.total}
                    </p>
                  </div>
                </div>

                {/* Progress Stepper */}
                {order.status === 'cancelled' ? (
                  <div className="flex items-center gap-3 p-4 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-200">
                    <XCircle className="w-6 h-6 text-rose-400 shrink-0" />
                    <div>
                      <p className="font-bold text-sm">This order was cancelled</p>
                      <p className="text-xs text-rose-300/80">
                        Please approach the counter if you need assistance.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {STEPS.map((st, idx) => {
                      const Icon = st.icon;
                      const done = idx <= currentIdx;
                      const isCurrent = idx === currentIdx;

                      return (
                        <div
                          key={st.status}
                          className={`rounded-2xl p-3.5 border transition-all ${
                            isCurrent
                              ? 'bg-amber-400/15 border-amber-400 text-white shadow-md shadow-amber-400/10'
                              : done
                              ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-200'
                              : 'bg-zinc-950/60 border-white/8 text-zinc-500'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <Icon
                              className={`w-5 h-5 ${
                                isCurrent
                                  ? 'text-amber-400 animate-bounce'
                                  : done
                                  ? 'text-emerald-400'
                                  : 'text-zinc-600'
                              }`}
                            />
                            <span className="text-[10px] font-mono-num uppercase font-bold">
                              Step {idx + 1}
                            </span>
                          </div>
                          <p className="font-display font-bold text-sm">{st.label}</p>
                          <p className="text-[11px] opacity-80 mt-0.5">{st.desc}</p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Ordered Items Breakdown */}
                <div className="rounded-2xl bg-zinc-950/70 border border-white/8 p-4 space-y-2.5">
                  {order.items.map((item) => (
                    <div
                      key={item.cartItemId}
                      className="flex items-start justify-between gap-3 text-xs sm:text-sm"
                    >
                      <div>
                        <span className="font-mono-num font-bold text-amber-400 mr-2">
                          {item.quantity}×
                        </span>
                        <span className="font-semibold text-white">{item.name}</span>
                        <span className="text-zinc-400 ml-1.5">
                          (
                          {[
                            item.selectedSize.label,
                            item.drinkBase,
                            item.sugarLevel ? `${item.sugarLevel} Sugar` : null,
                            item.iceLevel,
                            item.fryFlavor,
                            item.sauceChoice,
                          ]
                            .filter(Boolean)
                            .join(' • ')}
                          )
                        </span>
                        {item.addOns.length > 0 && (
                          <span className="text-amber-300 ml-1.5">
                            + {item.addOns.map((a) => a.name).join(', ')}
                          </span>
                        )}
                      </div>
                      <span className="font-mono-num text-zinc-300 font-semibold shrink-0">
                        ₱{item.unitPrice * item.quantity}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

