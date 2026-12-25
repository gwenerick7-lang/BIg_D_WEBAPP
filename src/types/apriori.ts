export type RuleChangeStatus = 'new' | 'retained' | 'modified' | 'dropped';

export type RuleItemRole = 'antecedent' | 'consequent';

export type LoyaltyTransactionType =
  | 'base_earn'
  | 'apriori_bundle_bonus'
  | 'redemption'
  | 'manual_adjustment';

export type OilTrendStatus =
  | 'sharp_hike'
  | 'moderate_hike'
  | 'stable'
  | 'moderate_drop'
  | 'sharp_drop';

export interface MiningRun {
  runId: number;
  runDate: string; // YYYY-MM-DD
  previousRunId: number | null;
  minSupport: number;
  minConfidence: number;
  minLift: number;
  totalTransactionsScanned: number;
  newRulesCount: number;
  retainedRulesCount: number;
  modifiedRulesCount: number;
  droppedRulesCount: number;
  executedAt: string;
}

export interface RuleItemEntry {
  ruleId: number;
  productId: string; // Maps to MenuItem.id SKU
  role: RuleItemRole;
}

export interface AssociationRule {
  ruleId: number;
  runId: number;
  ruleHash: string; // Deterministic hash of sorted(antecedentIds) + '->' + sorted(consequentIds)
  antecedentIds: string[];
  consequentIds: string[];
  support: number;
  confidence: number;
  lift: number;
  changeStatus: RuleChangeStatus;
  previousRuleId: number | null;
  supportDelta: number;
  confidenceDelta: number;
  liftDelta: number;
  bonusPoints: number;
  multiplier: number; // e.g. 1.15 -> +15% order-value point bonus
  isActive: boolean;
  isManualOverride?: boolean;
  createdAt: string;
}

export interface DailyAprioriMetric {
  metricId: number;
  runId: number;
  runDate: string; // YYYY-MM-DD
  activeRulesCount: number;
  newRulesCount: number;
  modifiedRulesCount: number;
  retainedRulesCount: number;
  droppedRulesCount: number;
  avgSupport: number;
  avgConfidence: number;
  avgLift: number;
  maxLift: number;
}

export interface LoyaltyTransaction {
  transactionId: string;
  userId: string;
  memberName: string;
  orderId: string;
  ruleId: number | null;
  pointsDelta: number;
  balanceAfter: number;
  transactionType: LoyaltyTransactionType;
  notes: string;
  branch: string;
  createdAt: string;
}

export interface OilPriceTick {
  tickId: number;
  recordedDate: string; // YYYY-MM-DD
  benchmarkName: string;
  priceValue: number; // USD/bbl
  localDieselPhpPerLiter: number; // PHP/L local context for Laguna & Taguig riders
  pctChange24h: number;
  trendStatus: OilTrendStatus;
  bonusCapMultiplier: number; // Bounded guardrail: 0.80 sharp hike, 0.90 moderate hike, 1.00 normal/drop
  source: string;
}

export interface UpsellSuggestion {
  rule: AssociationRule;
  missingProductIds: string[];
  projectedBonusPoints: number;
}

export interface CartLoyaltyEvaluation {
  baseRate: number; // 0.10 = 1 pt per ₱10
  basePoints: number;
  matchedRule: AssociationRule | null;
  allMatchedRules: AssociationRule[];
  rawDynamicBonus: number;
  globalMaxBonusCap: number;
  oilCapMultiplier: number;
  oilTrendStatus: OilTrendStatus;
  effectiveCap: number;
  cappedDynamicBonus: number;
  wasGuardrailCapped: boolean;
  finalLoyaltyAward: number;
  upsellSuggestions: UpsellSuggestion[];
}
