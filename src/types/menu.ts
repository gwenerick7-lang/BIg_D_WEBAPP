export type ThemeMode = 'dark' | 'light';
export type ProductViewMode = 'image' | '3d';

export type PortalRole = 'auth' | 'customer' | 'staff' | 'admin';

export type CustomerScreen =
  | 'home'
  | 'catalog'
  | 'detail'
  | 'cart'
  | 'checkout'
  | 'delivery'
  | 'pickup'
  | 'stores'
  | 'points'
  | 'account'
  | 'contact';

export type StaffScreen =
  | 'orders'
  | 'pickup-codes'
  | 'availability'
  | 'schedule'
  | 'account';

export type AdminScreen =
  | 'dashboard'
  | 'orders'
  | 'menu'
  | 'branches'
  | 'staff'
  | 'attendance'
  | 'selfie-review'
  | 'points'
  | 'apriori'
  | 'customers'
  | 'reports'
  | 'audit'
  | 'more';

export type ChatChannelId = 'ai' | 'hr' | 'manager' | 'staff-group' | null;

export type CategoryId =
  | 'classic-milk-tea'
  | 'deluxe-milk-tea'
  | 'cream-cheese-milk-tea'
  | 'fruit-tea-soda'
  | 'milk-based'
  | 'coffee-extraction'
  | 'sea-salt-series'
  | 'blended'
  | 'pastries'
  | 'pasta'
  | 'snacks'
  | 'rice-meals'
  | 'extras';

export type CustomizationType =
  | 'juts-daks-tea'
  | 'fruit-tea-soda'
  | 'coffee-milk-temp'
  | 'blended'
  | 'fries'
  | 'snack'
  | 'rice-meal'
  | 'sauce-extra'
  | 'simple-extra';

export interface SizeOption {
  id: string;
  label: string;
  sublabel?: string;
  oz?: number;
  temp?: 'Iced' | 'Hot';
  price: number;
}

export interface AddOnItem {
  id: string;
  name: string;
  price: number;
  coffeeOnly?: boolean;
  category: 'drink' | 'food';
  subnote?: string;
}

export type ItemBadge = 'Bestseller' | 'Barista Pick' | 'Cream Cheese' | 'Must Try' | 'Signature';

export type VisualStyle = {
  primary: string;
  secondary: string;
  foam?: string;
  hasPearls?: boolean;
  imageUrl?: string;
  modelUrl?: string;
  kind:
    | 'milktea'
    | 'fruittea'
    | 'coffee-iced'
    | 'coffee-hot'
    | 'frappe'
    | 'pastry'
    | 'pasta'
    | 'fries'
    | 'snack'
    | 'ricemeal'
    | 'extra';
};

export interface MenuItem {
  id: string;
  name: string;
  category: CategoryId;
  description: string;
  sizes: SizeOption[];
  customizationType: CustomizationType;
  badges?: ItemBadge[];
  isCoffeeDrink?: boolean;
  visual: VisualStyle;
}

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  subtitle: string;
  group: 'Drinks' | 'Food';
}

export interface CartItem {
  cartItemId: string;
  menuItemId: string;
  name: string;
  category: CategoryId;
  selectedSize: SizeOption;
  drinkBase?: 'Fruit Tea' | 'Sparkling Soda';
  sugarLevel?: string;
  iceLevel?: string;
  fryFlavor?: string;
  sauceChoice?: string;
  addOns: AddOnItem[];
  notes?: string;
  quantity: number;
  unitPrice: number;
}

export type OrderStatus =
  | 'pending'
  | 'preparing'
  | 'ready'
  | 'out-for-delivery'
  | 'completed'
  | 'cancelled'
  | 'flagged';

export type FulfillmentType = 'dine-in' | 'pickup' | 'delivery';
export type PaymentMethod = 'cash' | 'gcash' | 'maya' | 'card';

export interface Order {
  id: string;
  orderNumber: number;
  customerName: string;
  customerInitials?: string;
  customerPhone: string;
  branchId: string;
  branchName: string;
  fulfillmentType: FulfillmentType;
  tableNumber?: string;
  deliveryAddress?: string;
  riderNote?: string;
  riderName?: string;
  paymentMethod: PaymentMethod;
  paymentRef?: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  pointsDiscount?: number;
  earnedBasePoints?: number;
  earnedBonusPoints?: number;
  matchedRuleId?: number;
  matchedRuleSummary?: string;
  oilCapMultiplierApplied?: number;
  total: number;
  status: OrderStatus;
  assignedStaff?: string;
  prepSecondsLeft?: number; // positive = remaining, negative = overdue
  prepSummary?: string;
  contextNote?: string;
  flagReason?: string;
  refundAmount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface BranchInfo {
  id: string;
  name: string;
  shortName: string;
  shopType: string;
  socialProof: string;
  address: string;
  hours: string;
  lat: number;
  lng: number;
  distanceMi: number;
  distanceKm: number;
  status: 'Open' | 'Always open' | 'Opening Soon' | 'Closed now';
  issueBadge?: string;
  managerName: string;
  managerInitials: string;
  salesToday: number;
  ordersToday: number;
  onShift: number;
  totalStaff: number;
  avgPrep: string;
  sales30d: string;
  orders30d: number;
  avgTicket: number;
  rating: number;
  acceptingOrders: boolean;
  acceptDelivery: boolean;
  acceptPickup: boolean;
  autoAccept: boolean;
  pauseOrders: boolean;
  showInLocator: boolean;
  prepTarget: string;
  radiusKm: number;
  deliveryFee: number;
}

export interface RewardItem {
  id: string;
  title: string;
  pointsCost: number;
  redeemedMonth: number;
  branchesLabel: string;
  active: boolean;
}

export interface PointsActivity {
  id: string;
  memberName: string;
  memberInitials: string;
  event: string;
  pointsDelta: number;
  balanceAfter: number;
  branch: string;
  when: string;
  actor: string;
  category: 'earned' | 'redeemed' | 'adjustment' | 'expired';
  ruleId?: number | null;
  transactionType?: 'base_earn' | 'apriori_bundle_bonus' | 'redemption' | 'manual_adjustment';
}

export interface StaffMember {
  id: string;
  name: string;
  initials: string;
  email: string;
  role: 'Owner · Admin' | 'Manager' | 'Cashier' | 'Barista & Kitchen' | 'Rider' | 'Needs a role';
  roleGroup: 'Admin' | 'Manager' | 'Cashier' | 'Kitchen' | 'Rider';
  branch: string;
  employmentType: 'Full-time' | 'Part-time';
  shiftToday: string;
  hoursWeek: number;
  status: 'Admin' | 'On shift' | 'Emergency leave' | 'Off today' | 'Pending';
  avatarColor: string;
}

export interface AttendanceRecord {
  id: string;
  staffName: string;
  initials: string;
  roleLabel: string;
  branch: string;
  clockInTime: string;
  shiftTime: string;
  matchScore: number | null;
  result: 'Verified' | 'Mismatch' | 'Needs review' | 'Selfie pending';
  attempts: number;
  photoQuality: 'Good' | 'Low light' | 'None';
  device: string;
  idSince: string;
  flagReasons?: string[];
  avatarColor: string;
}

export interface CustomerRecord {
  id: string;
  name: string;
  initials: string;
  email: string;
  phone: string;
  address: string;
  tier: 'Brewer' | 'Gold Cup' | 'Platinum';
  points: number;
  ordersCount: number;
  totalSpent: number;
  lastOrder: string;
  memberSince: string;
  favoriteBranch: string;
  staffNote: string;
  flagged?: boolean;
  avatarColor: string;
}

export interface AuditEvent {
  id: string;
  time: string;
  actorName: string;
  actorInitials: string;
  actorRole: string;
  action: string;
  target: string;
  branch: string;
  device: string;
  severity: 'Info' | 'Warning' | 'High';
  category: 'Orders' | 'Menu & prices' | 'Staff & roles' | 'Big D. Points' | 'Refunds' | 'Sign-ins';
  diffBefore?: string;
  diffAfter?: string;
  reason?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  senderName?: string;
  senderMeta?: string;
  senderInitials?: string;
  text: string;
  time: string;
}
