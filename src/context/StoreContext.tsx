import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AdminScreen,
  AttendanceRecord,
  AuditEvent,
  BranchInfo,
  CartItem,
  ChatChannelId,
  ChatMessage,
  CustomerRecord,
  CustomerScreen,
  FulfillmentType,
  MenuItem,
  Order,
  OrderStatus,
  PaymentMethod,
  PointsActivity,
  PortalRole,
  RewardItem,
  StaffMember,
  StaffScreen,
  ThemeMode,
} from '../types/menu';
import { MENU_ITEMS } from '../data/menuData';
import {
  INITIAL_ATTENDANCE,
  INITIAL_AUDIT_LOGS,
  INITIAL_BRANCHES,
  INITIAL_CHATS,
  INITIAL_CUSTOMERS,
  INITIAL_POINTS_LEDGER,
  INITIAL_PORTAL_ORDERS,
  INITIAL_REWARDS,
  INITIAL_STAFF,
} from '../data/hubData';

const STORAGE_KEYS = {
  THEME: 'big_d_theme_v2',
  PORTAL: 'big_d_portal_v2',
  CART: 'big_d_cart_v2',
  ORDERS: 'big_d_orders_v2',
  SOLD_OUT_ITEMS: 'big_d_sold_out_items_v2',
  SOLD_OUT_ADDONS: 'big_d_sold_out_addons_v2',
  POINTS: 'big_d_points_v2',
};

const SYNC_CHANNEL = 'big_d_realtime_sync_v2';

export interface ToastMessage {
  id: string;
  title: string;
  subtitle?: string;
  tone?: 'amber' | 'emerald' | 'rose';
}

interface PlaceOrderInput {
  customerName: string;
  customerPhone: string;
  fulfillmentType: FulfillmentType;
  branchId?: string;
  tableNumber?: string;
  deliveryAddress?: string;
  riderNote?: string;
  paymentMethod: PaymentMethod;
  paymentRef?: string;
  usePointsDiscount?: boolean;
}

const DEFAULT_CART: CartItem[] = [
  {
    cartItemId: 'seed-1',
    menuItemId: 'rm-pork-tonkatsu',
    name: 'Pork Tonkatsu',
    category: 'rice-meals',
    selectedSize: { id: 'meal', label: 'With Rice', price: 110 },
    addOns: [],
    quantity: 1,
    unitPrice: 110,
  },
  {
    cartItemId: 'seed-2',
    menuItemId: 'ce-caramel-macchiato',
    name: 'Caramel Macchiato',
    category: 'coffee-extraction',
    selectedSize: { id: 'iced-22', label: 'Iced 22 oz', sublabel: 'Daks Iced', oz: 22, temp: 'Iced', price: 150 },
    sugarLevel: '75%',
    iceLevel: 'Normal Ice',
    addOns: [],
    quantity: 2,
    unitPrice: 150,
  },
];

interface StoreContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  portal: PortalRole;
  setPortal: (role: PortalRole) => void;
  authDefaultRole: 'customer' | 'staff' | 'admin';
  setAuthDefaultRole: (role: 'customer' | 'staff' | 'admin') => void;
  logoutToAuth: (role?: 'customer' | 'staff' | 'admin') => void;

  customerScreen: CustomerScreen;
  setCustomerScreen: (s: CustomerScreen) => void;
  staffScreen: StaffScreen;
  setStaffScreen: (s: StaffScreen) => void;
  adminScreen: AdminScreen;
  setAdminScreen: (s: AdminScreen) => void;

  selectedProduct: MenuItem | null;
  openProductDetail: (item: MenuItem) => void;
  selectedBranchId: string;
  setSelectedBranchId: (id: string) => void;

  menuBoardsOpen: boolean;
  setMenuBoardsOpen: (open: boolean) => void;
  isMenuDrawerOpen: boolean;
  setIsMenuDrawerOpen: (open: boolean) => void;
  isCalculatorOpen: boolean;
  setIsCalculatorOpen: (open: boolean) => void;
  activeChat: ChatChannelId;
  setActiveChat: (ch: ChatChannelId) => void;
  chats: Record<'ai' | 'hr' | 'manager' | 'staff-group', ChatMessage[]>;
  sendChatMessage: (ch: 'ai' | 'hr' | 'manager' | 'staff-group', text: string) => void;

  menuItems: MenuItem[];
  updateMenuItemPrice: (itemId: string, newPrice: number, newDesc?: string) => void;
  addNewMenuItem: (item: MenuItem) => void;

  branches: BranchInfo[];
  toggleBranchField: (
    branchId: string,
    field: 'acceptingOrders' | 'acceptDelivery' | 'acceptPickup' | 'autoAccept' | 'pauseOrders' | 'showInLocator'
  ) => void;
  updateBranchTargets: (branchId: string, prepTarget: string, radiusKm: number) => void;

  rewards: RewardItem[];
  toggleRewardActive: (rewardId: string) => void;
  addReward: (title: string, pointsCost: number) => void;
  customerPoints: number;
  pointsLedger: PointsActivity[];
  redeemReward: (reward: RewardItem) => void;
  adjustMemberPoints: (memberName: string, delta: number, reason: string) => void;

  customerProfile: {
    name: string;
    initials: string;
    email: string;
    phone: string;
    address: string;
  };
  updateCustomerProfile: (patch: Partial<{ name: string; email: string; phone: string; address: string }>) => void;

  customers: CustomerRecord[];
  toggleCustomerFlag: (customerId: string) => void;

  staffMembers: StaffMember[];
  inviteStaffMember: (name: string, email: string, branch: string, roleGroup: StaffMember['roleGroup']) => void;
  approvePendingStaff: (staffId: string) => void;

  attendanceRecords: AttendanceRecord[];
  selectedSelfieId: string;
  setSelectedSelfieId: (id: string) => void;
  resolveSelfieReview: (id: string, result: AttendanceRecord['result'], reason: string) => void;
  recordStaffClockIn: (method: 'password' | 'qr') => void;

  auditLogs: AuditEvent[];
  addAuditEvent: (entry: Omit<AuditEvent, 'id' | 'time'>) => void;

  cart: CartItem[];
  orders: Order[];
  trackedOrderId: string;
  setTrackedOrderId: (id: string) => void;
  soldOutItemIds: string[];
  soldOutAddOnIds: string[];
  branchSoldOutMap: Record<string, string[]>;
  toasts: ToastMessage[];

  addToCart: (item: Omit<CartItem, 'cartItemId'>) => void;
  updateCartQuantity: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;

  placeOrder: (details: PlaceOrderInput) => Order;
  createWalkInOrder: (customerName: string, menuItemId: string, fulfillmentType: FulfillmentType) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  flagOrderToAdmin: (orderId: string, reason: string) => void;
  resolveRefundRequest: (orderId: string, approve: boolean) => void;

  toggleItemSoldOut: (menuItemId: string) => void;
  toggleBranchItemStock: (branchId: string, menuItemId: string) => void;
  toggleAddOnSoldOut: (addOnId: string) => void;
  markAllAvailable: () => void;
  resetDemoData: () => void;

  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

function safeLoad<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeMode>(() => safeLoad<ThemeMode>(STORAGE_KEYS.THEME, 'dark'));
  const [portal, setPortalState] = useState<PortalRole>(() => safeLoad<PortalRole>(STORAGE_KEYS.PORTAL, 'customer'));
  const [authDefaultRole, setAuthDefaultRole] = useState<'customer' | 'staff' | 'admin'>('customer');

  const [customerScreen, setCustomerScreen] = useState<CustomerScreen>('home');
  const [staffScreen, setStaffScreen] = useState<StaffScreen>('orders');
  const [adminScreen, setAdminScreen] = useState<AdminScreen>('dashboard');

  const [menuItems, setMenuItems] = useState<MenuItem[]>(MENU_ITEMS);
  const [selectedProduct, setSelectedProduct] = useState<MenuItem | null>(MENU_ITEMS[22]); // Okinawa Deluxe default
  const [selectedBranchId, setSelectedBranchId] = useState<string>('maginhawa');

  const [menuBoardsOpen, setMenuBoardsOpen] = useState(false);
  const [isMenuDrawerOpen, setIsMenuDrawerOpen] = useState(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [activeChat, setActiveChat] = useState<ChatChannelId>(null);
  const [chats, setChats] = useState(INITIAL_CHATS);

  const [branches, setBranches] = useState<BranchInfo[]>(INITIAL_BRANCHES);
  const [rewards, setRewards] = useState<RewardItem[]>(INITIAL_REWARDS);
  const [customerPoints, setCustomerPoints] = useState<number>(() => safeLoad(STORAGE_KEYS.POINTS, 1240));
  const [pointsLedger, setPointsLedger] = useState<PointsActivity[]>(INITIAL_POINTS_LEDGER);

  const [customerProfile, setCustomerProfile] = useState({
    name: 'Ana Reyes',
    initials: 'AR',
    email: 'customer@bigdhub.cafe',
    phone: '0917 000 0000',
    address: '45 Sample St., Project 4, Quezon City',
  });

  const [customers, setCustomers] = useState<CustomerRecord[]>(INITIAL_CUSTOMERS);
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>(INITIAL_STAFF);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(INITIAL_ATTENDANCE);
  const [selectedSelfieId, setSelectedSelfieId] = useState<string>('att-1');
  const [auditLogs, setAuditLogs] = useState<AuditEvent[]>(INITIAL_AUDIT_LOGS);

  const [cart, setCart] = useState<CartItem[]>(() => safeLoad(STORAGE_KEYS.CART, DEFAULT_CART));
  const [orders, setOrders] = useState<Order[]>(() => safeLoad(STORAGE_KEYS.ORDERS, INITIAL_PORTAL_ORDERS));
  const [trackedOrderId, setTrackedOrderId] = useState<string>('BD-2041');
  const [soldOutItemIds, setSoldOutItemIds] = useState<string[]>(() =>
    safeLoad(STORAGE_KEYS.SOLD_OUT_ITEMS, ['ce-hazelnut-charcoal'])
  );
  const [soldOutAddOnIds, setSoldOutAddOnIds] = useState<string[]>(() =>
    safeLoad(STORAGE_KEYS.SOLD_OUT_ADDONS, [])
  );
  const [branchSoldOutMap, setBranchSoldOutMap] = useState<Record<string, string[]>>({
    maginhawa: ['ce-hazelnut-charcoal'],
    katipunan: ['fts-chia-passion'],
    morato: ['rm-pork-chop'],
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Apply Dark / Light theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(theme);
    localStorage.setItem(STORAGE_KEYS.THEME, JSON.stringify(theme));
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const setPortal = useCallback((role: PortalRole) => {
    setPortalState(role);
    localStorage.setItem(STORAGE_KEYS.PORTAL, JSON.stringify(role));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const logoutToAuth = useCallback(
    (role: 'customer' | 'staff' | 'admin' = 'customer') => {
      setAuthDefaultRole(role);
      setIsMenuDrawerOpen(false);
      setActiveChat(null);
      setPortal('auth');
    },
    [setPortal]
  );

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const broadcastSync = useCallback(() => {
    try {
      const bc = new BroadcastChannel(SYNC_CHANNEL);
      bc.postMessage({ type: 'SYNC', timestamp: Date.now() });
      bc.close();
    } catch {
      // Ignore if BroadcastChannel unavailable
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SOLD_OUT_ITEMS, JSON.stringify(soldOutItemIds));
  }, [soldOutItemIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SOLD_OUT_ADDONS, JSON.stringify(soldOutAddOnIds));
  }, [soldOutAddOnIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.POINTS, JSON.stringify(customerPoints));
  }, [customerPoints]);

  // Live prep timer countdown tick every second for active Staff / Admin queues
  useEffect(() => {
    const interval = setInterval(() => {
      setOrders((prev) =>
        prev.map((o) => {
          if (o.status === 'preparing' && typeof o.prepSecondsLeft === 'number') {
            return { ...o, prepSecondsLeft: o.prepSecondsLeft - 1 };
          }
          return o;
        })
      );
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Cross-tab live sync
  useEffect(() => {
    const reloadShared = () => {
      setOrders(safeLoad(STORAGE_KEYS.ORDERS, INITIAL_PORTAL_ORDERS));
      setSoldOutItemIds(safeLoad(STORAGE_KEYS.SOLD_OUT_ITEMS, ['ce-hazelnut-charcoal']));
      setSoldOutAddOnIds(safeLoad(STORAGE_KEYS.SOLD_OUT_ADDONS, []));
    };
    const onStorage = (e: StorageEvent) => {
      if (
        e.key === STORAGE_KEYS.ORDERS ||
        e.key === STORAGE_KEYS.SOLD_OUT_ITEMS ||
        e.key === STORAGE_KEYS.SOLD_OUT_ADDONS
      ) {
        reloadShared();
      }
    };
    window.addEventListener('storage', onStorage);
    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel(SYNC_CHANNEL);
      bc.onmessage = () => reloadShared();
    } catch {
      bc = null;
    }
    return () => {
      window.removeEventListener('storage', onStorage);
      bc?.close();
    };
  }, []);

  const addAuditEvent = useCallback((entry: Omit<AuditEvent, 'id' | 'time'>) => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setAuditLogs((prev) => [{ ...entry, id: `aud-${Date.now()}`, time }, ...prev]);
  }, []);

  const openProductDetail = useCallback((item: MenuItem) => {
    setSelectedProduct(item);
    setCustomerScreen('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const addToCart = useCallback(
    (newItem: Omit<CartItem, 'cartItemId'>) => {
      setCart((prev) => {
        const signature = JSON.stringify({
          menuItemId: newItem.menuItemId,
          sizeId: newItem.selectedSize.id,
          drinkBase: newItem.drinkBase || '',
          sugarLevel: newItem.sugarLevel || '',
          iceLevel: newItem.iceLevel || '',
          fryFlavor: newItem.fryFlavor || '',
          sauceChoice: newItem.sauceChoice || '',
          addOns: newItem.addOns.map((a) => a.id).sort(),
          notes: (newItem.notes || '').trim(),
        });

        const existingIndex = prev.findIndex((item) => {
          const itemSig = JSON.stringify({
            menuItemId: item.menuItemId,
            sizeId: item.selectedSize.id,
            drinkBase: item.drinkBase || '',
            sugarLevel: item.sugarLevel || '',
            iceLevel: item.iceLevel || '',
            fryFlavor: item.fryFlavor || '',
            sauceChoice: item.sauceChoice || '',
            addOns: item.addOns.map((a) => a.id).sort(),
            notes: (item.notes || '').trim(),
          });
          return itemSig === signature;
        });

        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + newItem.quantity,
          };
          return updated;
        }

        const cartItemId = `ci-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        return [...prev, { ...newItem, cartItemId }];
      });

      pushToast({
        title: `Added ${newItem.quantity}× ${newItem.name}`,
        subtitle: `${newItem.selectedSize.label} · ₱${newItem.unitPrice * newItem.quantity}`,
        tone: 'amber',
      });
    },
    [pushToast]
  );

  const updateCartQuantity = useCallback((cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const placeOrder = useCallback(
    (details: PlaceOrderInput): Order => {
      const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
      const branch = branches.find((b) => b.id === (details.branchId || selectedBranchId)) || branches[0];
      const deliveryFee = details.fulfillmentType === 'delivery' ? branch.deliveryFee : 0;
      const pointsDiscount = details.usePointsDiscount && customerPoints >= 300 ? 30 : 0;
      const total = Math.max(0, subtotal + deliveryFee - pointsDiscount);
      const maxNum = orders.reduce((max, o) => Math.max(max, o.orderNumber), 2045);
      const nextNum = maxNum + 1;
      const now = new Date().toISOString();

      const earnedPoints = Math.floor(total / 10);
      const netPointsDelta = earnedPoints - (pointsDiscount > 0 ? 300 : 0);

      const createdOrder: Order = {
        id: `BD-${nextNum}`,
        orderNumber: nextNum,
        customerName: details.customerName.trim() || customerProfile.name,
        customerInitials: customerProfile.initials,
        customerPhone: details.customerPhone.trim() || customerProfile.phone,
        branchId: branch.id,
        branchName: branch.name,
        fulfillmentType: details.fulfillmentType,
        tableNumber: details.tableNumber,
        deliveryAddress: details.deliveryAddress,
        riderNote: details.riderNote,
        riderName: details.fulfillmentType === 'delivery' ? 'Jun Dizon' : undefined,
        paymentMethod: details.paymentMethod,
        paymentRef: details.paymentRef,
        items: [...cart],
        subtotal,
        deliveryFee,
        pointsDiscount,
        total,
        status: 'pending',
        assignedStaff: 'Rica S.',
        prepSecondsLeft: 480,
        contextNote:
          details.fulfillmentType === 'delivery'
            ? 'Rider: Jun Dizon, arrives in ~25 min'
            : `Customer shows code BD-${nextNum}`,
        createdAt: now,
        updatedAt: now,
      };

      setOrders((prev) => [createdOrder, ...prev]);
      setTrackedOrderId(createdOrder.id);
      setCart([]);

      if (netPointsDelta !== 0) {
        setCustomerPoints((p) => {
          const nextBal = Math.max(0, p + netPointsDelta);
          setPointsLedger((ledger) => [
            {
              id: `pl-${Date.now()}`,
              memberName: createdOrder.customerName,
              memberInitials: customerProfile.initials,
              event: `Order ${createdOrder.id} · Today`,
              pointsDelta: netPointsDelta,
              balanceAfter: nextBal,
              branch: branch.name,
              when: 'Just now',
              actor: 'System',
              category: netPointsDelta >= 0 ? 'earned' : 'redeemed',
            },
            ...ledger,
          ]);
          return nextBal;
        });
      }

      setTimeout(broadcastSync, 20);
      pushToast({
        title: `Order ${createdOrder.id} Placed!`,
        subtitle: `₱${createdOrder.total} · +${earnedPoints} Big D. Points earned`,
        tone: 'emerald',
      });

      return createdOrder;
    },
    [cart, branches, selectedBranchId, customerPoints, orders, customerProfile, broadcastSync, pushToast]
  );

  const createWalkInOrder = useCallback(
    (customerName: string, menuItemId: string, fulfillmentType: FulfillmentType): Order => {
      const found = menuItems.find((m) => m.id === menuItemId) || menuItems[0];
      const sz = found.sizes[0];
      const branch = branches.find((b) => b.id === selectedBranchId) || branches[0];
      const maxNum = orders.reduce((max, o) => Math.max(max, o.orderNumber), 2045);
      const nextNum = maxNum + 1;
      const now = new Date().toISOString();

      const order: Order = {
        id: `BD-${nextNum}`,
        orderNumber: nextNum,
        customerName: customerName.trim() || 'Walk-in Guest',
        customerInitials: (customerName.trim().slice(0, 2) || 'WG').toUpperCase(),
        customerPhone: '—',
        branchId: branch.id,
        branchName: branch.name,
        fulfillmentType,
        paymentMethod: 'cash',
        items: [
          {
            cartItemId: `wi-${Date.now()}`,
            menuItemId: found.id,
            name: found.name,
            category: found.category,
            selectedSize: sz,
            sugarLevel: '100%',
            iceLevel: 'Normal Ice',
            addOns: [],
            quantity: 1,
            unitPrice: sz.price,
          },
        ],
        subtotal: sz.price,
        deliveryFee: 0,
        total: sz.price,
        status: 'pending',
        assignedStaff: 'Rico S.',
        prepSecondsLeft: 480,
        contextNote: `Customer shows code BD-${nextNum}`,
        createdAt: now,
        updatedAt: now,
      };

      setOrders((prev) => [order, ...prev]);
      addAuditEvent({
        actorName: 'Rico Santos',
        actorInitials: 'RS',
        actorRole: 'Staff',
        action: 'Created walk-in order',
        target: `${order.id} · ${found.name}`,
        branch: branch.name,
        device: 'Counter tablet',
        severity: 'Info',
        category: 'Orders',
      });
      pushToast({
        title: `Walk-in Ticket ${order.id} Added`,
        subtitle: `${found.name} (${sz.label}) · ₱${sz.price}`,
        tone: 'emerald',
      });
      return order;
    },
    [menuItems, branches, selectedBranchId, orders, addAuditEvent, pushToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      const now = new Date().toISOString();
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== orderId) return o;
          let prepSummary = o.prepSummary;
          if (status === 'ready' && typeof o.prepSecondsLeft === 'number') {
            if (o.prepSecondsLeft >= 0) {
              const used = Math.max(30, 480 - o.prepSecondsLeft);
              const mm = String(Math.floor(used / 60)).padStart(2, '0');
              const ss = String(used % 60).padStart(2, '0');
              prepSummary = `${mm}:${ss}`;
            } else {
              const late = Math.abs(o.prepSecondsLeft);
              const mm = String(Math.floor(late / 60)).padStart(2, '0');
              const ss = String(late % 60).padStart(2, '0');
              prepSummary = `-${mm}:${ss}`;
            }
          }
          return {
            ...o,
            status,
            prepSecondsLeft: status === 'preparing' ? o.prepSecondsLeft ?? 480 : o.prepSecondsLeft,
            prepSummary,
            updatedAt: now,
          };
        })
      );
      setTimeout(broadcastSync, 20);
      addAuditEvent({
        actorName: portal === 'admin' ? 'Lia Mendoza' : 'Rico Santos',
        actorInitials: portal === 'admin' ? 'LM' : 'RS',
        actorRole: portal === 'admin' ? 'Owner · Admin' : 'Staff',
        action: 'Updated order status',
        target: `${orderId} → ${status}`,
        branch: 'Maginhawa Hub',
        device: 'Tablet',
        severity: status === 'cancelled' ? 'Warning' : 'Info',
        category: 'Orders',
      });
      pushToast({
        title: `${orderId} → ${status.replace(/-/g, ' ').toUpperCase()}`,
        tone: status === 'cancelled' ? 'rose' : 'emerald',
      });
    },
    [portal, broadcastSync, addAuditEvent, pushToast]
  );

  const flagOrderToAdmin = useCallback(
    (orderId: string, reason: string) => {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: 'flagged',
                flagReason: reason || 'Flagged by staff for admin review',
                refundAmount: Math.min(o.total, 115),
                updatedAt: new Date().toISOString(),
              }
            : o
        )
      );
      addAuditEvent({
        actorName: 'Rico Santos',
        actorInitials: 'RS',
        actorRole: 'Staff',
        action: 'Flagged order to admin',
        target: `${orderId} · ${reason}`,
        branch: 'Maginhawa Hub',
        device: 'Counter tablet',
        severity: 'Warning',
        category: 'Refunds',
      });
      pushToast({
        title: `${orderId} Flagged to Admin`,
        subtitle: 'Added to Admin refund & attention queue.',
        tone: 'amber',
      });
    },
    [addAuditEvent, pushToast]
  );

  const resolveRefundRequest = useCallback(
    (orderId: string, approve: boolean) => {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: approve ? 'completed' : 'ready',
                flagReason: undefined,
                updatedAt: new Date().toISOString(),
              }
            : o
        )
      );
      addAuditEvent({
        actorName: 'Lia Mendoza',
        actorInitials: 'LM',
        actorRole: 'Owner · Admin',
        action: approve ? 'Approved refund' : 'Declined refund',
        target: orderId,
        branch: 'Katipunan Hub',
        device: 'Chrome · Desktop',
        severity: 'Warning',
        category: 'Refunds',
      });
      pushToast({
        title: approve ? `Refund Approved for ${orderId}` : `Refund Declined for ${orderId}`,
        subtitle: 'Logged in immutable Audit log.',
        tone: approve ? 'emerald' : 'amber',
      });
    },
    [addAuditEvent, pushToast]
  );

  const updateMenuItemPrice = useCallback(
    (itemId: string, newPrice: number, newDesc?: string) => {
      let oldPrice = 0;
      let itemName = '';
      setMenuItems((prev) =>
        prev.map((item) => {
          if (item.id !== itemId) return item;
          itemName = item.name;
          oldPrice = item.sizes[0]?.price || newPrice;
          const delta = newPrice - oldPrice;
          return {
            ...item,
            description: newDesc !== undefined ? newDesc : item.description,
            sizes: item.sizes.map((sz, idx) => ({
              ...sz,
              price: idx === 0 ? newPrice : Math.max(15, sz.price + delta),
            })),
          };
        })
      );
      addAuditEvent({
        actorName: 'Lia Mendoza',
        actorInitials: 'LM',
        actorRole: 'Owner · Admin',
        action: 'Changed price',
        target: `${itemName || itemId} ₱${oldPrice} → ₱${newPrice}`,
        branch: 'All branches',
        device: 'Chrome · Desktop',
        severity: 'Warning',
        category: 'Menu & prices',
        diffBefore: `₱${oldPrice}`,
        diffAfter: `₱${newPrice}`,
      });
      pushToast({
        title: `Saved Price Update`,
        subtitle: `Live across all 3 Big D. branches.`,
        tone: 'emerald',
      });
    },
    [addAuditEvent, pushToast]
  );

  const addNewMenuItem = useCallback(
    (item: MenuItem) => {
      setMenuItems((prev) => [item, ...prev]);
      addAuditEvent({
        actorName: 'Lia Mendoza',
        actorInitials: 'LM',
        actorRole: 'Owner · Admin',
        action: 'Added menu item',
        target: `${item.name} (₱${item.sizes[0]?.price ?? 0})`,
        branch: 'All branches',
        device: 'Chrome · Desktop',
        severity: 'Info',
        category: 'Menu & prices',
      });
      pushToast({
        title: `Added "${item.name}" to Menu`,
        subtitle: 'Available immediately on Customer catalog.',
        tone: 'emerald',
      });
    },
    [addAuditEvent, pushToast]
  );

  const toggleBranchField = useCallback(
    (
      branchId: string,
      field: 'acceptingOrders' | 'acceptDelivery' | 'acceptPickup' | 'autoAccept' | 'pauseOrders' | 'showInLocator'
    ) => {
      setBranches((prev) =>
        prev.map((b) => (b.id === branchId ? { ...b, [field]: !b[field] } : b))
      );
      pushToast({
        title: 'Branch Setting Updated',
        tone: 'amber',
      });
    },
    [pushToast]
  );

  const updateBranchTargets = useCallback(
    (branchId: string, prepTarget: string, radiusKm: number) => {
      setBranches((prev) =>
        prev.map((b) => (b.id === branchId ? { ...b, prepTarget, radiusKm } : b))
      );
      pushToast({
        title: 'Saved Branch Operational Settings',
        tone: 'emerald',
      });
    },
    [pushToast]
  );

  const toggleRewardActive = useCallback((rewardId: string) => {
    setRewards((prev) =>
      prev.map((r) => (r.id === rewardId ? { ...r, active: !r.active } : r))
    );
  }, []);

  const addReward = useCallback(
    (title: string, pointsCost: number) => {
      setRewards((prev) => [
        ...prev,
        {
          id: `rew-${Date.now()}`,
          title,
          pointsCost,
          redeemedMonth: 0,
          branchesLabel: 'All 3',
          active: true,
        },
      ]);
      pushToast({
        title: `Added Reward: ${title}`,
        subtitle: `${pointsCost} Big D. Points`,
        tone: 'emerald',
      });
    },
    [pushToast]
  );

  const redeemReward = useCallback(
    (reward: RewardItem) => {
      if (customerPoints < reward.pointsCost) {
        pushToast({
          title: 'Not enough Big D. Points yet',
          subtitle: `You need ${reward.pointsCost - customerPoints} more points to redeem ${reward.title}.`,
          tone: 'rose',
        });
        return;
      }
      setCustomerPoints((prev) => {
        const next = prev - reward.pointsCost;
        setPointsLedger((ledger) => [
          {
            id: `pl-${Date.now()}`,
            memberName: customerProfile.name,
            memberInitials: customerProfile.initials,
            event: `Reward: ${reward.title}`,
            pointsDelta: -reward.pointsCost,
            balanceAfter: next,
            branch: 'Maginhawa Hub',
            when: 'Just now',
            actor: 'Customer App',
            category: 'redeemed',
          },
          ...ledger,
        ]);
        return next;
      });
      pushToast({
        title: `Redeemed ${reward.title}!`,
        subtitle: `-${reward.pointsCost} Big D. Points · Voucher ready at checkout`,
        tone: 'emerald',
      });
    },
    [customerPoints, customerProfile, pushToast]
  );

  const adjustMemberPoints = useCallback(
    (memberName: string, delta: number, reason: string) => {
      const isPrimary = memberName.toLowerCase().includes('ana');
      const nextBal = isPrimary ? Math.max(0, customerPoints + delta) : 1500 + delta;
      if (isPrimary) {
        setCustomerPoints(nextBal);
      }
      setCustomers((prev) =>
        prev.map((c) =>
          c.name.toLowerCase() === memberName.toLowerCase()
            ? { ...c, points: Math.max(0, c.points + delta) }
            : c
        )
      );
      const initials = memberName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
      setPointsLedger((prev) => [
        {
          id: `pl-${Date.now()}`,
          memberName,
          memberInitials: initials || 'MB',
          event: `Manual adjustment · ${reason}`,
          pointsDelta: delta,
          balanceAfter: nextBal,
          branch: 'Maginhawa Hub',
          when: 'Just now',
          actor: 'Lia M.',
          category: 'adjustment',
        },
        ...prev,
      ]);
      addAuditEvent({
        actorName: 'Lia Mendoza',
        actorInitials: 'LM',
        actorRole: 'Owner · Admin',
        action: 'Adjusted points',
        target: `${memberName} ${delta >= 0 ? `+${delta}` : delta} pts · ${reason}`,
        branch: 'All branches',
        device: 'Chrome · Desktop',
        severity: 'Warning',
        category: 'Big D. Points',
      });
      pushToast({
        title: `Adjusted Big D. Points (${delta >= 0 ? `+${delta}` : delta})`,
        subtitle: `${memberName} · Logged to Audit log`,
        tone: 'emerald',
      });
    },
    [customerPoints, addAuditEvent, pushToast]
  );

  const updateCustomerProfile = useCallback(
    (patch: Partial<{ name: string; email: string; phone: string; address: string }>) => {
      setCustomerProfile((prev) => {
        const nextName = patch.name !== undefined ? patch.name : prev.name;
        const initials = nextName
          .split(' ')
          .filter(Boolean)
          .map((w) => w[0])
          .join('')
          .slice(0, 2)
          .toUpperCase();
        return { ...prev, ...patch, initials: initials || prev.initials };
      });
      pushToast({
        title: 'Account Profile Saved',
        tone: 'emerald',
      });
    },
    [pushToast]
  );

  const toggleCustomerFlag = useCallback(
    (customerId: string) => {
      setCustomers((prev) =>
        prev.map((c) => (c.id === customerId ? { ...c, flagged: !c.flagged } : c))
      );
      pushToast({
        title: 'Updated Customer Account Flag',
        tone: 'amber',
      });
    },
    [pushToast]
  );

  const inviteStaffMember = useCallback(
    (name: string, email: string, branch: string, roleGroup: StaffMember['roleGroup']) => {
      const initials = name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
      const roleMap: Record<StaffMember['roleGroup'], StaffMember['role']> = {
        Admin: 'Owner · Admin',
        Manager: 'Manager',
        Cashier: 'Cashier',
        Kitchen: 'Barista & Kitchen',
        Rider: 'Rider',
      };
      setStaffMembers((prev) => [
        {
          id: `st-${Date.now()}`,
          name,
          initials: initials || 'NW',
          email,
          role: roleMap[roleGroup],
          roleGroup,
          branch,
          employmentType: 'Full-time',
          shiftToday: '8:00 AM – 4:00 PM',
          hoursWeek: 0,
          status: 'Pending',
          avatarColor: '#f59e0b',
        },
        ...prev,
      ]);
      addAuditEvent({
        actorName: 'Lia Mendoza',
        actorInitials: 'LM',
        actorRole: 'Owner · Admin',
        action: 'Invited staff',
        target: `${name} · ${branch}`,
        branch,
        device: 'Chrome · Desktop',
        severity: 'Info',
        category: 'Staff & roles',
      });
      pushToast({
        title: `Invitation Sent to ${name}`,
        subtitle: `${roleMap[roleGroup]} · ${branch}`,
        tone: 'emerald',
      });
    },
    [addAuditEvent, pushToast]
  );

  const approvePendingStaff = useCallback(
    (staffId: string) => {
      setStaffMembers((prev) =>
        prev.map((s) =>
          s.id === staffId
            ? { ...s, role: s.role === 'Needs a role' ? 'Cashier' : s.role, status: 'On shift', shiftToday: '7:00 AM – 3:00 PM' }
            : s
        )
      );
      pushToast({
        title: 'Staff Role Assigned & Activated',
        tone: 'emerald',
      });
    },
    [pushToast]
  );

  const resolveSelfieReview = useCallback(
    (id: string, result: AttendanceRecord['result'], reason: string) => {
      let targetStaff = '';
      setAttendanceRecords((prev) =>
        prev.map((r) => {
          if (r.id !== id) return r;
          targetStaff = r.staffName;
          return { ...r, result };
        })
      );
      addAuditEvent({
        actorName: 'Lia Mendoza',
        actorInitials: 'LM',
        actorRole: 'Owner · Admin',
        action: `Selfie review: ${result}`,
        target: `${targetStaff} · ${reason || 'Reviewed by Admin'}`,
        branch: 'Maginhawa Hub',
        device: 'Chrome · Desktop',
        severity: result === 'Mismatch' ? 'High' : 'Warning',
        category: 'Staff & roles',
      });
      pushToast({
        title: `Attendance Marked: ${result}`,
        subtitle: `${targetStaff} · Saved to Audit log`,
        tone: result === 'Mismatch' ? 'rose' : 'emerald',
      });
    },
    [addAuditEvent, pushToast]
  );

  const recordStaffClockIn = useCallback(
    (method: 'password' | 'qr') => {
      const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      addAuditEvent({
        actorName: 'Rico Santos',
        actorInitials: 'RS',
        actorRole: 'Barista & Kitchen',
        action: method === 'qr' ? 'Clocked in via QR + Selfie' : 'Signed in via Password',
        target: `Maginhawa Hub · ${nowTime}`,
        branch: 'Maginhawa Hub',
        device: 'Counter tablet',
        severity: 'Info',
        category: 'Staff & roles',
      });
    },
    [addAuditEvent]
  );

  const toggleItemSoldOut = useCallback(
    (menuItemId: string) => {
      setSoldOutItemIds((prev) => {
        const exists = prev.includes(menuItemId);
        const next = exists ? prev.filter((id) => id !== menuItemId) : [...prev, menuItemId];
        return next;
      });
      setTimeout(broadcastSync, 20);
    },
    [broadcastSync]
  );

  const toggleBranchItemStock = useCallback((branchId: string, menuItemId: string) => {
    setBranchSoldOutMap((prev) => {
      const current = prev[branchId] || [];
      const exists = current.includes(menuItemId);
      return {
        ...prev,
        [branchId]: exists ? current.filter((id) => id !== menuItemId) : [...current, menuItemId],
      };
    });
  }, []);

  const toggleAddOnSoldOut = useCallback(
    (addOnId: string) => {
      setSoldOutAddOnIds((prev) => {
        const exists = prev.includes(addOnId);
        return exists ? prev.filter((id) => id !== addOnId) : [...prev, addOnId];
      });
      setTimeout(broadcastSync, 20);
    },
    [broadcastSync]
  );

  const markAllAvailable = useCallback(() => {
    setSoldOutItemIds([]);
    setSoldOutAddOnIds([]);
    setBranchSoldOutMap({ maginhawa: [], katipunan: [], morato: [] });
    setTimeout(broadcastSync, 20);
    pushToast({
      title: 'All Menu Items & Add-Ons Restocked',
      subtitle: 'Everything is now marked available across Big D. hubs.',
      tone: 'emerald',
    });
  }, [broadcastSync, pushToast]);

  const resetDemoData = useCallback(() => {
    setOrders(INITIAL_PORTAL_ORDERS);
    setSoldOutItemIds(['ce-hazelnut-charcoal']);
    setSoldOutAddOnIds([]);
    setCustomerPoints(1240);
    pushToast({
      title: 'Big D. Hub Demo Data Restored',
      tone: 'amber',
    });
  }, [pushToast]);

  const sendChatMessage = useCallback(
    (ch: 'ai' | 'hr' | 'manager' | 'staff-group', text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const userMsg: ChatMessage = {
        id: `msg-${Date.now()}`,
        sender: 'me',
        text: trimmed,
        time: ch === 'staff-group' ? `${nowTime} · You` : nowTime,
      };
      setChats((prev) => ({
        ...prev,
        [ch]: [...prev[ch], userMsg],
      }));

      // Smart contextual auto-reply
      setTimeout(() => {
        let replyText = '';
        const q = trimmed.toLowerCase();
        if (ch === 'ai') {
          if (q.includes('point') || q.includes('reward') || q.includes('tier')) {
            replyText = `You currently have ${customerPoints.toLocaleString()} Big D. Points (Brewer tier — ${Math.max(
              0,
              1500 - customerPoints
            )} pts to Gold Cup)! You earn 1 point per ₱10 spent, and 300 pts gets ₱30 off at checkout.`;
          } else if (q.includes('hour') || q.includes('branch') || q.includes('store') || q.includes('where')) {
            replyText =
              'We have 3 open hubs today: Maginhawa Hub (7 AM–10 PM), Katipunan Hub (6:30 AM–11 PM), and Tomas Morato Hub (8 AM–9 PM).';
          } else if (q.includes('order') || q.includes('track') || q.includes('status')) {
            const active = orders.find((o) => o.id === trackedOrderId) || orders[0];
            replyText = active
              ? `Order ${active.id} (${active.fulfillmentType}) at ${active.branchName} is currently "${active.status.toUpperCase()}".`
              : 'No active orders right now — tap Menu to customize a Juts (16 oz) or Daks (22 oz) drink!';
          } else {
            replyText =
              'Try our Okinawa Deluxe Cream Cheese Milk Tea (Juts ₱80 · Daks ₱100), Strawberry Matcha (₱100), Caramel Macchiato (from ₱80), or Pork Tonkatsu Rice Meal (₱110)!';
          }
        } else if (ch === 'hr') {
          replyText =
            'Got your message! HR has logged this note and will update your shift / attendance record within 15 minutes.';
        } else if (ch === 'manager') {
          replyText =
            'Copy that! Updating the floor schedule and checking cup/ingredient stock at the counter now.';
        } else {
          replyText = 'Noted, thanks for the heads-up! Updating our station prep now.';
        }

        const botMsg: ChatMessage = {
          id: `msg-reply-${Date.now()}`,
          sender: 'them',
          senderName: ch === 'staff-group' ? 'Rica S.' : undefined,
          senderMeta: ch === 'staff-group' ? 'Cashier · Maginhawa Hub' : undefined,
          senderInitials: ch === 'staff-group' ? 'RS' : undefined,
          text: replyText,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setChats((prev) => ({
          ...prev,
          [ch]: [...prev[ch], botMsg],
        }));
      }, 450);
    },
    [customerPoints, orders, trackedOrderId]
  );

  return (
    <StoreContext.Provider
      value={{
        theme,
        toggleTheme,
        portal,
        setPortal,
        authDefaultRole,
        setAuthDefaultRole,
        logoutToAuth,
        customerScreen,
        setCustomerScreen,
        staffScreen,
        setStaffScreen,
        adminScreen,
        setAdminScreen,
        selectedProduct,
        openProductDetail,
        selectedBranchId,
        setSelectedBranchId,
        menuBoardsOpen,
        setMenuBoardsOpen,
        isMenuDrawerOpen,
        setIsMenuDrawerOpen,
        isCalculatorOpen,
        setIsCalculatorOpen,
        activeChat,
        setActiveChat,
        chats,
        sendChatMessage,
        menuItems,
        updateMenuItemPrice,
        addNewMenuItem,
        branches,
        toggleBranchField,
        updateBranchTargets,
        rewards,
        toggleRewardActive,
        addReward,
        customerPoints,
        pointsLedger,
        redeemReward,
        adjustMemberPoints,
        customerProfile,
        updateCustomerProfile,
        customers,
        toggleCustomerFlag,
        staffMembers,
        inviteStaffMember,
        approvePendingStaff,
        attendanceRecords,
        selectedSelfieId,
        setSelectedSelfieId,
        resolveSelfieReview,
        recordStaffClockIn,
        auditLogs,
        addAuditEvent,
        cart,
        orders,
        trackedOrderId,
        setTrackedOrderId,
        soldOutItemIds,
        soldOutAddOnIds,
        branchSoldOutMap,
        toasts,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        placeOrder,
        createWalkInOrder,
        updateOrderStatus,
        flagOrderToAdmin,
        resolveRefundRequest,
        toggleItemSoldOut,
        toggleBranchItemStock,
        toggleAddOnSoldOut,
        markAllAvailable,
        resetDemoData,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
