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
  ProductViewMode,
  RewardItem,
  StaffMember,
  StaffScreen,
  ThemeMode,
} from '../types/menu';
import { MENU_ITEMS } from '../data/menuData';
import {
  AssociationRule,
  CartLoyaltyEvaluation,
  DailyAprioriMetric,
  LoyaltyTransaction,
  MiningRun,
  OilPriceTick,
} from '../types/apriori';
import {
  INITIAL_ASSOCIATION_RULES,
  INITIAL_DAILY_APRIORI_METRICS,
  INITIAL_LOYALTY_TRANSACTIONS,
  INITIAL_MINING_RUNS,
  INITIAL_OIL_PRICE_TICKS,
} from '../data/aprioriData';
import {
  DEFAULT_GLOBAL_MAX_BONUS_CAP,
  deriveOilGuardrail,
  evaluateCartLoyalty,
  formatRuleLabel,
  runAsyncAprioriBatchJob,
} from '../services/loyaltyRuleService';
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
import {
  LiveWeather,
  computeDistanceKm,
  fetchBranchWeather,
  formatManilaTime,
  kmToMiles,
} from '../services/publicApis';

const STORAGE_KEYS = {
  THEME: 'big_d_theme_v3',
  PORTAL: 'big_d_portal_v3',
  CART: 'big_d_cart_v3',
  ORDERS: 'big_d_orders_v3',
  SOLD_OUT_ITEMS: 'big_d_sold_out_items_v3',
  SOLD_OUT_ADDONS: 'big_d_sold_out_addons_v3',
  POINTS: 'big_d_points_v3',
  POINTS_LEDGER: 'big_d_points_ledger_v3',
  MINING_RUNS: 'big_d_mining_runs_v1',
  ASSOC_RULES: 'big_d_assoc_rules_v1',
  APRIORI_METRICS: 'big_d_apriori_metrics_v1',
  OIL_TICKS: 'big_d_oil_ticks_v1',
  LOYALTY_TX: 'big_d_loyalty_tx_v1',
  GLOBAL_BONUS_CAP: 'big_d_global_bonus_cap_v1',
};

const SYNC_CHANNEL = 'big_d_realtime_sync_v3';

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
    selectedSize: {
      id: 'iced-22',
      label: 'Iced 22 oz',
      sublabel: 'Daks Iced',
      oz: 22,
      temp: 'Iced',
      price: 150,
    },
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
  productViewMode: ProductViewMode;
  setProductViewMode: (mode: ProductViewMode) => void;
  toggleProductViewMode: () => void;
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

  // Geolocation & Live Open-Meteo Weather for Selected Branch
  userCoords: { lat: number; lng: number } | null;
  locatingUser: boolean;
  requestUserLocation: () => void;
  branchWeather: LiveWeather | null;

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
    field:
      | 'acceptingOrders'
      | 'acceptDelivery'
      | 'acceptPickup'
      | 'autoAccept'
      | 'pauseOrders'
      | 'showInLocator'
  ) => void;
  updateBranchTargets: (branchId: string, prepTarget: string, radiusKm: number) => void;

  rewards: RewardItem[];
  toggleRewardActive: (rewardId: string) => void;
  addReward: (title: string, pointsCost: number) => void;
  customerPoints: number;
  pointsLedger: PointsActivity[];
  loyaltyTransactions: LoyaltyTransaction[];
  redeemReward: (reward: RewardItem) => void;
  adjustMemberPoints: (memberName: string, delta: number, reason: string) => void;

  // Apriori Precomputed Rules, Daily Snapshots & Oil Guardrail State
  miningRuns: MiningRun[];
  activeMiningRun: MiningRun;
  associationRules: AssociationRule[];
  activeAssociationRules: AssociationRule[];
  dailyAprioriMetrics: DailyAprioriMetric[];
  oilPriceTicks: OilPriceTick[];
  latestOilTick: OilPriceTick;
  globalMaxBonusCap: number;
  isBatchMining: boolean;
  evaluateCurrentCart: (orderTotalOverride?: number) => CartLoyaltyEvaluation;
  quickAddProductToCart: (menuItemId: string) => void;
  triggerDailyAprioriMining: (opts?: {
    minSupport?: number;
    minConfidence?: number;
    minLift?: number;
  }) => Promise<void>;
  overrideAssociationRule: (
    ruleId: number,
    patch: { bonusPoints?: number; multiplier?: number; isActive?: boolean }
  ) => void;
  updateGlobalMaxBonusCap: (newCap: number) => void;
  recordOilMarketScenario: (params: {
    priceValue: number;
    pctChange24h: number;
    localDieselPhpPerLiter: number;
  }) => void;

  customerProfile: {
    name: string;
    initials: string;
    email: string;
    phone: string;
    address: string;
  };
  updateCustomerProfile: (
    patch: Partial<{ name: string; email: string; phone: string; address: string }>
  ) => void;

  customers: CustomerRecord[];
  toggleCustomerFlag: (customerId: string) => void;

  staffMembers: StaffMember[];
  inviteStaffMember: (
    name: string,
    email: string,
    branch: string,
    roleGroup: StaffMember['roleGroup']
  ) => void;
  approvePendingStaff: (staffId: string) => void;

  attendanceRecords: AttendanceRecord[];
  selectedSelfieId: string;
  setSelectedSelfieId: (id: string) => void;
  resolveSelfieReview: (
    id: string,
    result: AttendanceRecord['result'],
    reason: string
  ) => void;
  recordStaffClockIn: (method: 'password' | 'qr') => void;
  staffClockInTime: string;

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
  createWalkInOrder: (
    customerName: string,
    menuItemId: string,
    fulfillmentType: FulfillmentType
  ) => Order;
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
  const [theme, setTheme] = useState<ThemeMode>(() =>
    safeLoad<ThemeMode>(STORAGE_KEYS.THEME, 'dark')
  );
  const [productViewMode, setProductViewMode] = useState<ProductViewMode>('image');
  const [portal, setPortalState] = useState<PortalRole>(() =>
    safeLoad<PortalRole>(STORAGE_KEYS.PORTAL, 'customer')
  );
  const [authDefaultRole, setAuthDefaultRole] = useState<'customer' | 'staff' | 'admin'>(
    'customer'
  );

  const [customerScreen, setCustomerScreen] = useState<CustomerScreen>('home');
  const [staffScreen, setStaffScreen] = useState<StaffScreen>('orders');
  const [adminScreen, setAdminScreen] = useState<AdminScreen>('dashboard');

  const [menuItems, setMenuItems] = useState<MenuItem[]>(MENU_ITEMS);
  const [selectedProduct, setSelectedProduct] = useState<MenuItem | null>(MENU_ITEMS[22]);
  const [selectedBranchId, setSelectedBranchId] = useState<string>('santarosa');

  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locatingUser, setLocatingUser] = useState(false);
  const [branchWeather, setBranchWeather] = useState<LiveWeather | null>(null);
  const [staffClockInTime, setStaffClockInTime] = useState<string>('6:56 AM');

  const [menuBoardsOpen, setMenuBoardsOpen] = useState(false);
  const [isMenuDrawerOpen, setIsMenuDrawerOpen] = useState(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [activeChat, setActiveChat] = useState<ChatChannelId>(null);
  const [chats, setChats] = useState(INITIAL_CHATS);

  const [branches, setBranches] = useState<BranchInfo[]>(INITIAL_BRANCHES);
  const [rewards, setRewards] = useState<RewardItem[]>(INITIAL_REWARDS);
  const [customerPoints, setCustomerPoints] = useState<number>(() =>
    safeLoad(STORAGE_KEYS.POINTS, 1240)
  );
  const [pointsLedger, setPointsLedger] = useState<PointsActivity[]>(() =>
    safeLoad(STORAGE_KEYS.POINTS_LEDGER, INITIAL_POINTS_LEDGER)
  );
  const [loyaltyTransactions, setLoyaltyTransactions] = useState<LoyaltyTransaction[]>(() =>
    safeLoad(STORAGE_KEYS.LOYALTY_TX, INITIAL_LOYALTY_TRANSACTIONS)
  );
  const [miningRuns, setMiningRuns] = useState<MiningRun[]>(() =>
    safeLoad(STORAGE_KEYS.MINING_RUNS, INITIAL_MINING_RUNS)
  );
  const [associationRules, setAssociationRules] = useState<AssociationRule[]>(() =>
    safeLoad(STORAGE_KEYS.ASSOC_RULES, INITIAL_ASSOCIATION_RULES)
  );
  const [dailyAprioriMetrics, setDailyAprioriMetrics] = useState<DailyAprioriMetric[]>(() =>
    safeLoad(STORAGE_KEYS.APRIORI_METRICS, INITIAL_DAILY_APRIORI_METRICS)
  );
  const [oilPriceTicks, setOilPriceTicks] = useState<OilPriceTick[]>(() =>
    safeLoad(STORAGE_KEYS.OIL_TICKS, INITIAL_OIL_PRICE_TICKS)
  );
  const [globalMaxBonusCap, setGlobalMaxBonusCap] = useState<number>(() =>
    safeLoad(STORAGE_KEYS.GLOBAL_BONUS_CAP, DEFAULT_GLOBAL_MAX_BONUS_CAP)
  );
  const [isBatchMining, setIsBatchMining] = useState<boolean>(false);

  const [customerProfile, setCustomerProfile] = useState({
    name: 'Ana Reyes',
    initials: 'AR',
    email: 'customer@bigdhub.cafe',
    phone: '0917 000 0000',
    address: 'Phase 2, San Lorenzo South, Brgy. Malitlit, Santa Rosa, Laguna',
  });

  const [customers, setCustomers] = useState<CustomerRecord[]>(INITIAL_CUSTOMERS);
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>(INITIAL_STAFF);
  const [attendanceRecords, setAttendanceRecords] =
    useState<AttendanceRecord[]>(INITIAL_ATTENDANCE);
  const [selectedSelfieId, setSelectedSelfieId] = useState<string>('att-1');
  const [auditLogs, setAuditLogs] = useState<AuditEvent[]>(INITIAL_AUDIT_LOGS);

  const [cart, setCart] = useState<CartItem[]>(() =>
    safeLoad(STORAGE_KEYS.CART, DEFAULT_CART)
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    safeLoad(STORAGE_KEYS.ORDERS, INITIAL_PORTAL_ORDERS)
  );
  const [trackedOrderId, setTrackedOrderId] = useState<string>('BD-2041');
  const [soldOutItemIds, setSoldOutItemIds] = useState<string[]>(() =>
    safeLoad(STORAGE_KEYS.SOLD_OUT_ITEMS, ['ce-hazelnut-charcoal'])
  );
  const [soldOutAddOnIds, setSoldOutAddOnIds] = useState<string[]>(() =>
    safeLoad(STORAGE_KEYS.SOLD_OUT_ADDONS, [])
  );
  const [branchSoldOutMap, setBranchSoldOutMap] = useState<Record<string, string[]>>({
    santarosa: ['ce-hazelnut-charcoal'],
    katapatan: ['fts-chia-passion'],
    unocabuyao: [],
    taguig: ['rm-pork-chop'],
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

  const toggleProductViewMode = useCallback(() => {
    setProductViewMode((prev) => (prev === 'image' ? '3d' : 'image'));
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

  // Fetch live Open-Meteo weather whenever selected branch changes
  useEffect(() => {
    let active = true;
    const branch = branches.find((b) => b.id === selectedBranchId) || branches[0];
    if (!branch) return;
    fetchBranchWeather(branch.lat, branch.lng).then((w) => {
      if (active && w) setBranchWeather(w);
    });
    return () => {
      active = false;
    };
  }, [selectedBranchId, branches]);

  // Browser Geolocation API -> Live Distance to all 4 Real Big D. Branches
  const requestUserLocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      pushToast({
        title: 'Geolocation unavailable',
        subtitle: 'Your browser does not support GPS geolocation.',
        tone: 'rose',
      });
      return;
    }

    setLocatingUser(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserCoords({ lat: latitude, lng: longitude });

        let nearestId = 'santarosa';
        let minKm = Infinity;

        setBranches((prev) => {
          const updated = prev.map((b) => {
            const km = computeDistanceKm(latitude, longitude, b.lat, b.lng);
            const mi = kmToMiles(km);
            if (km < minKm) {
              minKm = km;
              nearestId = b.id;
            }
            return { ...b, distanceKm: km, distanceMi: mi };
          });
          return updated;
        });

        setSelectedBranchId(nearestId);
        setLocatingUser(false);
        const found = INITIAL_BRANCHES.find((b) => b.id === nearestId);
        pushToast({
          title: `Nearest Hub: ${found?.shortName || 'Santa Rosa'}`,
          subtitle: `${kmToMiles(minKm)} mi (${minKm} km) from your live GPS location`,
          tone: 'emerald',
        });
      },
      () => {
        setLocatingUser(false);
        pushToast({
          title: 'Location permission declined',
          subtitle: 'Showing default Laguna / Metro Manila hub distances.',
          tone: 'amber',
        });
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, [pushToast]);

  const broadcastSync = useCallback(() => {
    try {
      const bc = new BroadcastChannel(SYNC_CHANNEL);
      bc.postMessage({ type: 'SYNC', timestamp: Date.now() });
      bc.close();
    } catch {
      // Ignore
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

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.POINTS_LEDGER, JSON.stringify(pointsLedger));
  }, [pointsLedger]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LOYALTY_TX, JSON.stringify(loyaltyTransactions));
  }, [loyaltyTransactions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MINING_RUNS, JSON.stringify(miningRuns));
  }, [miningRuns]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ASSOC_RULES, JSON.stringify(associationRules));
  }, [associationRules]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.APRIORI_METRICS, JSON.stringify(dailyAprioriMetrics));
  }, [dailyAprioriMetrics]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.OIL_TICKS, JSON.stringify(oilPriceTicks));
  }, [oilPriceTicks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.GLOBAL_BONUS_CAP, JSON.stringify(globalMaxBonusCap));
  }, [globalMaxBonusCap]);

  // Live prep timer countdown tick every second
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
      setMiningRuns(safeLoad(STORAGE_KEYS.MINING_RUNS, INITIAL_MINING_RUNS));
      setAssociationRules(safeLoad(STORAGE_KEYS.ASSOC_RULES, INITIAL_ASSOCIATION_RULES));
      setDailyAprioriMetrics(
        safeLoad(STORAGE_KEYS.APRIORI_METRICS, INITIAL_DAILY_APRIORI_METRICS)
      );
      setOilPriceTicks(safeLoad(STORAGE_KEYS.OIL_TICKS, INITIAL_OIL_PRICE_TICKS));
      setLoyaltyTransactions(
        safeLoad(STORAGE_KEYS.LOYALTY_TX, INITIAL_LOYALTY_TRANSACTIONS)
      );
      setPointsLedger(safeLoad(STORAGE_KEYS.POINTS_LEDGER, INITIAL_POINTS_LEDGER));
      setCustomerPoints(safeLoad(STORAGE_KEYS.POINTS, 1240));
      setGlobalMaxBonusCap(
        safeLoad(STORAGE_KEYS.GLOBAL_BONUS_CAP, DEFAULT_GLOBAL_MAX_BONUS_CAP)
      );
    };
    const onStorage = (e: StorageEvent) => {
      if (
        e.key === STORAGE_KEYS.ORDERS ||
        e.key === STORAGE_KEYS.SOLD_OUT_ITEMS ||
        e.key === STORAGE_KEYS.SOLD_OUT_ADDONS ||
        e.key === STORAGE_KEYS.ASSOC_RULES ||
        e.key === STORAGE_KEYS.OIL_TICKS ||
        e.key === STORAGE_KEYS.MINING_RUNS ||
        e.key === STORAGE_KEYS.LOYALTY_TX ||
        e.key === STORAGE_KEYS.POINTS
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
    const time = formatManilaTime(new Date(), false);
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

  const activeMiningRun =
    miningRuns.length > 0
      ? miningRuns.reduce((latest, r) => (r.runId > latest.runId ? r : latest), miningRuns[0])
      : INITIAL_MINING_RUNS[INITIAL_MINING_RUNS.length - 1];

  const activeAssociationRules = associationRules.filter(
    (r) => r.runId === activeMiningRun.runId
  );

  const latestOilTick =
    oilPriceTicks.length > 0
      ? oilPriceTicks[oilPriceTicks.length - 1]
      : INITIAL_OIL_PRICE_TICKS[INITIAL_OIL_PRICE_TICKS.length - 1];

  const evaluateCurrentCart = useCallback(
    (orderTotalOverride?: number): CartLoyaltyEvaluation => {
      const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
      const effectiveOrderTotal =
        typeof orderTotalOverride === 'number' ? Math.max(0, orderTotalOverride) : subtotal;
      return evaluateCartLoyalty({
        cart,
        orderTotal: effectiveOrderTotal,
        activeRules: activeAssociationRules,
        latestOilTick,
        soldOutItemIds,
        globalMaxBonusCap,
      });
    },
    [cart, activeAssociationRules, latestOilTick, soldOutItemIds, globalMaxBonusCap]
  );

  const quickAddProductToCart = useCallback(
    (menuItemId: string) => {
      const found = menuItems.find((m) => m.id === menuItemId);
      if (!found || soldOutItemIds.includes(found.id)) return;
      const defaultSize = found.sizes[0];
      const isDrink =
        found.category !== 'snacks' &&
        found.category !== 'rice-meals' &&
        found.category !== 'extras';
      addToCart({
        menuItemId: found.id,
        name: found.name,
        category: found.category,
        selectedSize: defaultSize,
        drinkBase: found.customizationType === 'fruit-tea-soda' ? 'Fruit Tea' : undefined,
        sugarLevel: isDrink ? '100%' : undefined,
        iceLevel:
          isDrink &&
          found.customizationType !== 'blended' &&
          defaultSize.temp !== 'Hot'
            ? 'Normal Ice'
            : undefined,
        fryFlavor: found.customizationType === 'fries' ? 'Sour Cream' : undefined,
        sauceChoice: found.customizationType === 'sauce-extra' ? 'Garlic Mayo' : undefined,
        addOns: [],
        quantity: 1,
        unitPrice: defaultSize.price,
      });
    },
    [menuItems, soldOutItemIds, addToCart]
  );

  const placeOrder = useCallback(
    (details: PlaceOrderInput): Order => {
      const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
      const branch =
        branches.find((b) => b.id === (details.branchId || selectedBranchId)) || branches[0];
      const deliveryFee = details.fulfillmentType === 'delivery' ? branch.deliveryFee : 0;
      const pointsDiscount = details.usePointsDiscount && customerPoints >= 300 ? 30 : 0;
      const total = Math.max(0, subtotal + deliveryFee - pointsDiscount);
      const maxNum = orders.reduce((max, o) => Math.max(max, o.orderNumber), 2045);
      const nextNum = maxNum + 1;
      const now = new Date().toISOString();

      // Precomputed active rule lookup (O(R) in-memory — zero synchronous Apriori mining!)
      const loyaltyEval = evaluateCartLoyalty({
        cart,
        orderTotal: total,
        activeRules: activeAssociationRules,
        latestOilTick,
        soldOutItemIds,
        globalMaxBonusCap,
      });

      const earnedBasePoints = loyaltyEval.basePoints;
      const earnedBonusPoints = loyaltyEval.cappedDynamicBonus;
      const totalEarnedPoints = loyaltyEval.finalLoyaltyAward;
      const redeemedPoints = pointsDiscount > 0 ? 300 : 0;
      const netPointsDelta = totalEarnedPoints - redeemedPoints;
      const matchedRuleSummary = loyaltyEval.matchedRule
        ? formatRuleLabel(loyaltyEval.matchedRule, menuItems)
        : undefined;

      const createdOrder: Order = {
        id: `BD-${nextNum}`,
        orderNumber: nextNum,
        customerName: details.customerName.trim() || customerProfile.name,
        customerInitials: customerProfile.initials,
        customerPhone: details.customerPhone.trim() || customerProfile.phone,
        branchId: branch.id,
        branchName: branch.shortName,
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
        earnedBasePoints,
        earnedBonusPoints,
        matchedRuleId: loyaltyEval.matchedRule?.ruleId,
        matchedRuleSummary,
        oilCapMultiplierApplied: loyaltyEval.oilCapMultiplier,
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

      const whenStr = formatManilaTime(new Date(), false);
      const runningStart = customerPoints;
      let runningBal = runningStart;

      const newLedgerEntries: PointsActivity[] = [];
      const newTxEntries: LoyaltyTransaction[] = [];

      if (redeemedPoints > 0) {
        runningBal = Math.max(0, runningBal - redeemedPoints);
        newLedgerEntries.push({
          id: `pl-red-${Date.now()}`,
          memberName: createdOrder.customerName,
          memberInitials: customerProfile.initials,
          event: `Checkout discount · ${createdOrder.id}`,
          pointsDelta: -redeemedPoints,
          balanceAfter: runningBal,
          branch: branch.shortName,
          when: whenStr,
          actor: 'Checkout',
          category: 'redeemed',
          ruleId: null,
          transactionType: 'redemption',
        });
        newTxEntries.push({
          transactionId: `ltx-red-${Date.now()}`,
          userId: 'cust-1',
          memberName: createdOrder.customerName,
          orderId: createdOrder.id,
          ruleId: null,
          pointsDelta: -redeemedPoints,
          balanceAfter: runningBal,
          transactionType: 'redemption',
          notes: `Redeemed 300 pts for ₱30 off on ${createdOrder.id}`,
          branch: branch.shortName,
          createdAt: `Today · ${whenStr}`,
        });
      }

      if (earnedBasePoints > 0) {
        runningBal += earnedBasePoints;
        newLedgerEntries.push({
          id: `pl-base-${Date.now()}`,
          memberName: createdOrder.customerName,
          memberInitials: customerProfile.initials,
          event: `Order ${createdOrder.id} · Base earn`,
          pointsDelta: earnedBasePoints,
          balanceAfter: runningBal,
          branch: branch.shortName,
          when: whenStr,
          actor: 'System',
          category: 'earned',
          ruleId: null,
          transactionType: 'base_earn',
        });
        newTxEntries.push({
          transactionId: `ltx-base-${Date.now()}`,
          userId: 'cust-1',
          memberName: createdOrder.customerName,
          orderId: createdOrder.id,
          ruleId: null,
          pointsDelta: earnedBasePoints,
          balanceAfter: runningBal,
          transactionType: 'base_earn',
          notes: `Base earn on ${createdOrder.id} (₱${total} × 0.10)`,
          branch: branch.shortName,
          createdAt: `Today · ${whenStr}`,
        });
      }

      if (loyaltyEval.matchedRule && earnedBonusPoints > 0) {
        runningBal += earnedBonusPoints;
        const capNote =
          loyaltyEval.oilCapMultiplier < 1
            ? `, Oil cap ${Math.round(loyaltyEval.oilCapMultiplier * 100)}%`
            : '';
        const ruleNote = `Matched Rule #${loyaltyEval.matchedRule.ruleId}: ${matchedRuleSummary} (+${earnedBonusPoints} pts${capNote})`;

        newLedgerEntries.push({
          id: `pl-apr-${Date.now()}`,
          memberName: createdOrder.customerName,
          memberInitials: customerProfile.initials,
          event: `Apriori Bundle #${loyaltyEval.matchedRule.ruleId} · ${createdOrder.id}`,
          pointsDelta: earnedBonusPoints,
          balanceAfter: runningBal,
          branch: branch.shortName,
          when: whenStr,
          actor: 'Apriori Engine',
          category: 'earned',
          ruleId: loyaltyEval.matchedRule.ruleId,
          transactionType: 'apriori_bundle_bonus',
        });
        newTxEntries.push({
          transactionId: `ltx-apr-${Date.now()}`,
          userId: 'cust-1',
          memberName: createdOrder.customerName,
          orderId: createdOrder.id,
          ruleId: loyaltyEval.matchedRule.ruleId,
          pointsDelta: earnedBonusPoints,
          balanceAfter: runningBal,
          transactionType: 'apriori_bundle_bonus',
          notes: ruleNote,
          branch: branch.shortName,
          createdAt: `Today · ${whenStr}`,
        });
      }

      if (netPointsDelta !== 0 || newLedgerEntries.length > 0) {
        setCustomerPoints(runningBal);
        setPointsLedger((prev) => [...newLedgerEntries.reverse(), ...prev]);
        setLoyaltyTransactions((prev) => [...newTxEntries.reverse(), ...prev]);
      }

      setTimeout(broadcastSync, 20);
      pushToast({
        title: `Order ${createdOrder.id} Placed!`,
        subtitle:
          earnedBonusPoints > 0
            ? `${branch.shortName} · ₱${createdOrder.total} · +${earnedBasePoints} base +${earnedBonusPoints} bundle pts`
            : `${branch.shortName} · ₱${createdOrder.total} · +${totalEarnedPoints} Big D. Points`,
        tone: 'emerald',
      });

      return createdOrder;
    },
    [
      cart,
      branches,
      selectedBranchId,
      customerPoints,
      orders,
      customerProfile,
      activeAssociationRules,
      latestOilTick,
      soldOutItemIds,
      globalMaxBonusCap,
      menuItems,
      broadcastSync,
      pushToast,
    ]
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
        branchName: branch.shortName,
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
        branch: branch.shortName,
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
            prepSecondsLeft:
              status === 'preparing' ? o.prepSecondsLeft ?? 480 : o.prepSecondsLeft,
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
        branch: 'Santa Rosa',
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
        branch: 'Santa Rosa',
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
        branch: 'Katapatan',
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
        branch: 'All 4 branches',
        device: 'Chrome · Desktop',
        severity: 'Warning',
        category: 'Menu & prices',
        diffBefore: `₱${oldPrice}`,
        diffAfter: `₱${newPrice}`,
      });
      pushToast({
        title: `Saved Price Update`,
        subtitle: `Live across all 4 Big D. branches.`,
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
        branch: 'All 4 branches',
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
      field:
        | 'acceptingOrders'
        | 'acceptDelivery'
        | 'acceptPickup'
        | 'autoAccept'
        | 'pauseOrders'
        | 'showInLocator'
    ) => {
      setBranches((prev) =>
        prev.map((b) => {
          if (b.id !== branchId) return b;
          const nextVal = !b[field];
          let nextStatus = b.status;
          if (field === 'acceptingOrders') {
            nextStatus = nextVal ? (b.id === 'katapatan' ? 'Always open' : 'Open') : 'Closed now';
          }
          return { ...b, [field]: nextVal, status: nextStatus };
        })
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
          branchesLabel: 'All 4',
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
            branch: 'Santa Rosa',
            when: formatManilaTime(new Date(), false),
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
          branch: 'Santa Rosa',
          when: formatManilaTime(new Date(), false),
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
        branch: 'All 4 branches',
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
    (
      name: string,
      email: string,
      branch: string,
      roleGroup: StaffMember['roleGroup']
    ) => {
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
            ? {
                ...s,
                role: s.role === 'Needs a role' ? 'Cashier' : s.role,
                status: 'On shift',
                shiftToday: '7:00 AM – 3:00 PM',
              }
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
        branch: 'Santa Rosa',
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
      const nowTime = formatManilaTime(new Date(), false);
      setStaffClockInTime(nowTime);
      addAuditEvent({
        actorName: 'Rico Santos',
        actorInitials: 'RS',
        actorRole: 'Barista & Kitchen',
        action: method === 'qr' ? 'Clocked in via QR + Selfie' : 'Signed in via Password',
        target: `Santa Rosa · ${nowTime}`,
        branch: 'Santa Rosa',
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
        return exists ? prev.filter((id) => id !== menuItemId) : [...prev, menuItemId];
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
    setBranchSoldOutMap({ santarosa: [], katapatan: [], unocabuyao: [], taguig: [] });
    setTimeout(broadcastSync, 20);
    pushToast({
      title: 'All Menu Items & Add-Ons Restocked',
      subtitle: 'Everything is now marked available across all 4 Big D. hubs.',
      tone: 'emerald',
    });
  }, [broadcastSync, pushToast]);

  const triggerDailyAprioriMining = useCallback(
    async (opts?: { minSupport?: number; minConfidence?: number; minLift?: number }) => {
      if (isBatchMining) return;
      setIsBatchMining(true);
      try {
        const prevRun = activeMiningRun;
        const prevRules = associationRules.filter((r) => r.runId === prevRun.runId);
        const nextRunId = prevRun.runId + 1;
        const maxRuleId = associationRules.reduce((m, r) => Math.max(m, r.ruleId), 500);

        // Advance calendar date by 1 day from latest run so daily diff & trend chart grow cleanly
        const baseDate = new Date(`${prevRun.runDate}T00:00:00Z`);
        baseDate.setUTCDate(baseDate.getUTCDate() + 1);
        const runDate = baseDate.toISOString().slice(0, 10);

        const { newRun, minedRules, dailyMetric } = await runAsyncAprioriBatchJob({
          orders,
          previousRun: prevRun,
          previousRules: prevRules,
          nextRunId,
          nextRuleStartId: maxRuleId + 1,
          runDate,
          minSupport: opts?.minSupport ?? prevRun.minSupport,
          minConfidence: opts?.minConfidence ?? prevRun.minConfidence,
          minLift: opts?.minLift ?? prevRun.minLift,
        });

        setMiningRuns((prev) => [...prev, newRun]);
        setAssociationRules((prev) => [...prev, ...minedRules]);
        setDailyAprioriMetrics((prev) => [...prev, dailyMetric]);

        addAuditEvent({
          actorName: 'Apriori Batch Worker',
          actorInitials: 'AB',
          actorRole: 'Automated Job',
          action: 'Completed daily Apriori snapshot',
          target: `Run #${newRun.runId} (${runDate}) · +${newRun.newRulesCount} new · ${newRun.modifiedRulesCount} mod · -${newRun.droppedRulesCount} dropped`,
          branch: 'All 4 branches',
          device: 'Async Batch Worker',
          severity: 'Info',
          category: 'Big D. Points',
          diffBefore: `Run #${prevRun.runId} (${prevRun.runDate})`,
          diffAfter: `Run #${newRun.runId} (${dailyMetric.activeRulesCount} active rules, avg lift ${dailyMetric.avgLift.toFixed(2)})`,
        });

        setTimeout(broadcastSync, 20);
        pushToast({
          title: `Daily Apriori Snapshot #${newRun.runId} Ready`,
          subtitle: `Scanned ${newRun.totalTransactionsScanned} baskets · ${dailyMetric.activeRulesCount} active rules synced`,
          tone: 'emerald',
        });
      } finally {
        setIsBatchMining(false);
      }
    },
    [
      isBatchMining,
      activeMiningRun,
      associationRules,
      orders,
      addAuditEvent,
      broadcastSync,
      pushToast,
    ]
  );

  const overrideAssociationRule = useCallback(
    (
      ruleId: number,
      patch: { bonusPoints?: number; multiplier?: number; isActive?: boolean }
    ) => {
      let beforeDesc = '';
      let afterDesc = '';
      let ruleLabel = `Rule #${ruleId}`;

      setAssociationRules((prev) =>
        prev.map((r) => {
          if (r.ruleId !== ruleId) return r;
          ruleLabel = `Rule #${r.ruleId} (${formatRuleLabel(r, menuItems)})`;
          beforeDesc = `+${r.bonusPoints} pts · ${r.multiplier.toFixed(2)}× · ${
            r.isActive ? 'Active' : 'Disabled'
          }`;
          const updated: AssociationRule = {
            ...r,
            bonusPoints:
              patch.bonusPoints !== undefined
                ? Math.max(0, Math.min(120, Math.round(patch.bonusPoints)))
                : r.bonusPoints,
            multiplier:
              patch.multiplier !== undefined
                ? Math.max(1.0, Math.min(2.0, Number(patch.multiplier.toFixed(2))))
                : r.multiplier,
            isActive: patch.isActive !== undefined ? patch.isActive : r.isActive,
            isManualOverride: true,
          };
          afterDesc = `+${updated.bonusPoints} pts · ${updated.multiplier.toFixed(2)}× · ${
            updated.isActive ? 'Active' : 'Disabled'
          }`;
          return updated;
        })
      );

      addAuditEvent({
        actorName: 'Lia Mendoza',
        actorInitials: 'LM',
        actorRole: 'Owner · Admin',
        action: 'Overrode Apriori rule',
        target: ruleLabel,
        branch: 'All 4 branches',
        device: 'Chrome · Desktop',
        severity: 'Warning',
        category: 'Big D. Points',
        diffBefore: beforeDesc,
        diffAfter: afterDesc,
      });

      setTimeout(broadcastSync, 20);
      pushToast({
        title: `Updated ${ruleLabel}`,
        subtitle: afterDesc,
        tone: 'emerald',
      });
    },
    [menuItems, addAuditEvent, broadcastSync, pushToast]
  );

  const updateGlobalMaxBonusCap = useCallback(
    (newCap: number) => {
      const clamped = Math.max(15, Math.min(150, Math.round(newCap)));
      const prevCap = globalMaxBonusCap;
      setGlobalMaxBonusCap(clamped);
      addAuditEvent({
        actorName: 'Lia Mendoza',
        actorInitials: 'LM',
        actorRole: 'Owner · Admin',
        action: 'Updated loyalty max bonus cap',
        target: `Global dynamic bonus ceiling`,
        branch: 'All 4 branches',
        device: 'Chrome · Desktop',
        severity: 'Info',
        category: 'Big D. Points',
        diffBefore: `${prevCap} pts`,
        diffAfter: `${clamped} pts`,
      });
      setTimeout(broadcastSync, 20);
      pushToast({
        title: `Global Bonus Cap Set to ${clamped} pts`,
        subtitle: `Effective cap with oil guardrail: ${Math.floor(
          clamped * latestOilTick.bonusCapMultiplier
        )} pts`,
        tone: 'amber',
      });
    },
    [globalMaxBonusCap, latestOilTick, addAuditEvent, broadcastSync, pushToast]
  );

  const recordOilMarketScenario = useCallback(
    (params: {
      priceValue: number;
      pctChange24h: number;
      localDieselPhpPerLiter: number;
    }) => {
      const guardrail = deriveOilGuardrail(params.pctChange24h);
      setOilPriceTicks((prev) => {
        if (prev.length === 0) return prev;
        const last = prev[prev.length - 1];
        const updatedLast: OilPriceTick = {
          ...last,
          priceValue: Number(params.priceValue.toFixed(2)),
          localDieselPhpPerLiter: Number(params.localDieselPhpPerLiter.toFixed(2)),
          pctChange24h: Number(params.pctChange24h.toFixed(2)),
          trendStatus: guardrail.trendStatus,
          bonusCapMultiplier: guardrail.bonusCapMultiplier,
        };
        return [...prev.slice(0, -1), updatedLast];
      });

      addAuditEvent({
        actorName: 'Macro Oil Guardrail',
        actorInitials: 'OG',
        actorRole: 'Guardrail Feed',
        action: 'Updated fuel guardrail signal',
        target: `$${params.priceValue.toFixed(2)}/bbl (${
          params.pctChange24h >= 0 ? `+${params.pctChange24h.toFixed(2)}%` : `${params.pctChange24h.toFixed(2)}%`
        })`,
        branch: 'All 4 branches',
        device: 'DOE / EIA Feed',
        severity: guardrail.bonusCapMultiplier < 1 ? 'Warning' : 'Info',
        category: 'Big D. Points',
        diffBefore: `${Math.round(latestOilTick.bonusCapMultiplier * 100)}% bonus cap`,
        diffAfter: `${Math.round(guardrail.bonusCapMultiplier * 100)}% bonus cap (${guardrail.trendStatus.replace('_', ' ')})`,
      });

      setTimeout(broadcastSync, 20);
      pushToast({
        title: `Oil Guardrail: ${Math.round(guardrail.bonusCapMultiplier * 100)}% Bonus Cap`,
        subtitle: `$${params.priceValue.toFixed(2)}/bbl · Menu prices unchanged; loyalty bonus bounded`,
        tone: guardrail.bonusCapMultiplier < 1 ? 'amber' : 'emerald',
      });
    },
    [latestOilTick, addAuditEvent, broadcastSync, pushToast]
  );

  const resetDemoData = useCallback(() => {
    setOrders(INITIAL_PORTAL_ORDERS);
    setSoldOutItemIds(['ce-hazelnut-charcoal']);
    setSoldOutAddOnIds([]);
    setCustomerPoints(1240);
    setPointsLedger(INITIAL_POINTS_LEDGER);
    setLoyaltyTransactions(INITIAL_LOYALTY_TRANSACTIONS);
    setMiningRuns(INITIAL_MINING_RUNS);
    setAssociationRules(INITIAL_ASSOCIATION_RULES);
    setDailyAprioriMetrics(INITIAL_DAILY_APRIORI_METRICS);
    setOilPriceTicks(INITIAL_OIL_PRICE_TICKS);
    setGlobalMaxBonusCap(DEFAULT_GLOBAL_MAX_BONUS_CAP);
    setTimeout(broadcastSync, 20);
    pushToast({
      title: 'Big D. Hub Demo Data Restored',
      tone: 'amber',
    });
  }, [broadcastSync, pushToast]);

  const sendChatMessage = useCallback(
    (ch: 'ai' | 'hr' | 'manager' | 'staff-group', text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const nowTime = formatManilaTime(new Date(), false);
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

      setTimeout(() => {
        let replyText = '';
        const q = trimmed.toLowerCase();
        if (ch === 'ai') {
          if (q.includes('point') || q.includes('reward') || q.includes('tier')) {
            replyText = `You currently have ${customerPoints.toLocaleString()} Big D. Points (Brewer tier — ${Math.max(
              0,
              1500 - customerPoints
            )} pts to Gold Cup)! You earn 1 point per ₱10 spent, and 300 pts gets ₱30 off at checkout.`;
          } else if (
            q.includes('hour') ||
            q.includes('branch') ||
            q.includes('store') ||
            q.includes('where') ||
            q.includes('location')
          ) {
            replyText =
              'Our 4 official Big D. Coffee & Tea Hub locations: Santa Rosa (Centro de San Lorenzo, Malitlit · Open), Katapatan Homes Cabuyao (Always open 24h), Uno Cabuyao (12 P. Burgos St. · Opening Soon), and Taguig (F. Manalo, Calzada Tipas)!';
          } else if (q.includes('order') || q.includes('track') || q.includes('status')) {
            const active = orders.find((o) => o.id === trackedOrderId) || orders[0];
            replyText = active
              ? `Order ${active.id} (${active.fulfillmentType}) at Big D. ${active.branchName} is currently "${active.status.toUpperCase()}".`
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
          senderMeta: ch === 'staff-group' ? 'Cashier · Santa Rosa' : undefined,
          senderInitials: ch === 'staff-group' ? 'RS' : undefined,
          text: replyText,
          time: formatManilaTime(new Date(), false),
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
        productViewMode,
        setProductViewMode,
        toggleProductViewMode,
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
        userCoords,
        locatingUser,
        requestUserLocation,
        branchWeather,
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
        loyaltyTransactions,
        redeemReward,
        adjustMemberPoints,
        miningRuns,
        activeMiningRun,
        associationRules,
        activeAssociationRules,
        dailyAprioriMetrics,
        oilPriceTicks,
        latestOilTick,
        globalMaxBonusCap,
        isBatchMining,
        evaluateCurrentCart,
        quickAddProductToCart,
        triggerDailyAprioriMining,
        overrideAssociationRule,
        updateGlobalMaxBonusCap,
        recordOilMarketScenario,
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
        staffClockInTime,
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
