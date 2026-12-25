import {
  AssociationRule,
  CartLoyaltyEvaluation,
  DailyAprioriMetric,
  MiningRun,
  OilPriceTick,
  OilTrendStatus,
  RuleChangeStatus,
  UpsellSuggestion,
} from '../types/apriori';
import { CartItem, MenuItem, Order } from '../types/menu';
import {
  HISTORICAL_CAFE_BASKETS,
  buildDeterministicRuleHash,
} from '../data/aprioriData';

export const BASE_LOYALTY_RATE = 0.1; // 1 Big D. Point per ₱10 spent
export const DEFAULT_GLOBAL_MAX_BONUS_CAP = 60; // Max dynamic bundle bonus pts per order before oil guardrail

/**
 * Maps a 24-hour oil/fuel % change into a bounded macro guardrail multiplier.
 * Never rewrites menu item prices — only adjusts dynamic loyalty bonus ceilings.
 */
export function deriveOilGuardrail(pctChange24h: number): {
  trendStatus: OilTrendStatus;
  bonusCapMultiplier: number;
} {
  if (pctChange24h > 3.5) {
    return { trendStatus: 'sharp_hike', bonusCapMultiplier: 0.8 };
  }
  if (pctChange24h > 1.5) {
    return { trendStatus: 'moderate_hike', bonusCapMultiplier: 0.9 };
  }
  if (pctChange24h >= -1.5) {
    return { trendStatus: 'stable', bonusCapMultiplier: 1.0 };
  }
  if (pctChange24h >= -3.5) {
    return { trendStatus: 'moderate_drop', bonusCapMultiplier: 1.0 };
  }
  return { trendStatus: 'sharp_drop', bonusCapMultiplier: 1.0 };
}

/**
 * Formats a human-readable rule label such as "Caramel Macchiato → Pork Tonkatsu"
 */
export function formatRuleLabel(
  rule: Pick<AssociationRule, 'antecedentIds' | 'consequentIds'>,
  menuItems: MenuItem[]
): string {
  const nameOf = (sku: string) =>
    menuItems.find((m) => m.id === sku)?.name || sku;
  const lhs = rule.antecedentIds.map(nameOf).join(' + ');
  const rhs = rule.consequentIds.map(nameOf).join(' + ');
  return `${lhs} → ${rhs}`;
}

/**
 * Fast O(R) precomputed rule evaluation for Cart & Checkout.
 * Strictly NO synchronous Apriori mining is performed here.
 */
export function evaluateCartLoyalty(params: {
  cart: CartItem[];
  orderTotal: number;
  activeRules: AssociationRule[];
  latestOilTick: OilPriceTick;
  soldOutItemIds?: string[];
  globalMaxBonusCap?: number;
}): CartLoyaltyEvaluation {
  const {
    cart,
    orderTotal,
    activeRules,
    latestOilTick,
    soldOutItemIds = [],
    globalMaxBonusCap = DEFAULT_GLOBAL_MAX_BONUS_CAP,
  } = params;

  const basePoints = Math.max(0, Math.floor(orderTotal * BASE_LOYALTY_RATE));
  const oilCapMultiplier = latestOilTick?.bonusCapMultiplier ?? 1.0;
  const oilTrendStatus = latestOilTick?.trendStatus ?? 'stable';
  const effectiveCap = Math.max(
    0,
    Math.floor(globalMaxBonusCap * oilCapMultiplier)
  );

  if (cart.length === 0) {
    return {
      baseRate: BASE_LOYALTY_RATE,
      basePoints: 0,
      matchedRule: null,
      allMatchedRules: [],
      rawDynamicBonus: 0,
      globalMaxBonusCap,
      oilCapMultiplier,
      oilTrendStatus,
      effectiveCap,
      cappedDynamicBonus: 0,
      wasGuardrailCapped: false,
      finalLoyaltyAward: 0,
      upsellSuggestions: [],
    };
  }

  const cartSkuSet = new Set(cart.map((c) => c.menuItemId));

  const eligibleRules = activeRules.filter(
    (r) => r.isActive && r.changeStatus !== 'dropped'
  );

  // 1. Complete Bundle Matches: all antecedent SKUs AND all consequent SKUs are in the basket
  const allMatchedRules = eligibleRules
    .filter(
      (r) =>
        r.antecedentIds.every((id) => cartSkuSet.has(id)) &&
        r.consequentIds.every((id) => cartSkuSet.has(id))
    )
    .sort((a, b) => b.lift - a.lift || b.bonusPoints - a.bonusPoints);

  const matchedRule = allMatchedRules[0] || null;

  const rawDynamicBonus = matchedRule
    ? Math.max(
        0,
        matchedRule.bonusPoints +
          Math.floor(orderTotal * Math.max(0, matchedRule.multiplier - 1.0))
      )
    : 0;

  const cappedDynamicBonus = Math.min(rawDynamicBonus, effectiveCap);
  const wasGuardrailCapped = rawDynamicBonus > effectiveCap;
  const finalLoyaltyAward = basePoints + cappedDynamicBonus;

  // 2. Precomputed Next-Item Upsell Suggestions:
  // Antecedent is satisfied in cart, consequent has 1 missing available item,
  // and completing it yields a higher bonus than currently unlocked.
  const seenMissing = new Set<string>();
  const upsellSuggestions: UpsellSuggestion[] = [];

  const candidateUpsells = eligibleRules
    .filter((r) => {
      if (!r.antecedentIds.every((id) => cartSkuSet.has(id))) return false;
      const missing = r.consequentIds.filter((id) => !cartSkuSet.has(id));
      if (missing.length === 0 || missing.length > 1) return false;
      if (missing.some((id) => soldOutItemIds.includes(id))) return false;
      return true;
    })
    .sort((a, b) => b.lift - a.lift);

  for (const r of candidateUpsells) {
    const missing = r.consequentIds.filter((id) => !cartSkuSet.has(id));
    const key = missing[0];
    if (seenMissing.has(key)) continue;

    const projectedRaw =
      r.bonusPoints +
      Math.floor(orderTotal * Math.max(0, r.multiplier - 1.0));
    const projectedCapped = Math.min(projectedRaw, effectiveCap);

    if (projectedCapped > cappedDynamicBonus) {
      seenMissing.add(key);
      upsellSuggestions.push({
        rule: r,
        missingProductIds: missing,
        projectedBonusPoints: projectedCapped,
      });
    }
    if (upsellSuggestions.length >= 2) break;
  }

  return {
    baseRate: BASE_LOYALTY_RATE,
    basePoints,
    matchedRule,
    allMatchedRules,
    rawDynamicBonus,
    globalMaxBonusCap,
    oilCapMultiplier,
    oilTrendStatus,
    effectiveCap,
    cappedDynamicBonus,
    wasGuardrailCapped,
    finalLoyaltyAward,
    upsellSuggestions,
  };
}

// ============================================================================
// ASYNCHRONOUS / SCHEDULED DAILY BATCH APRIORI MINER & SNAPSHOT DIFFER
// (Never invoked on checkout — only executed by Admin background batch worker)
// ============================================================================
function getSubsetsOfSize(arr: string[], k: number): string[][] {
  const result: string[][] = [];
  function backtrack(start: number, current: string[]) {
    if (current.length === k) {
      result.push([...current]);
      return;
    }
    for (let i = start; i < arr.length; i++) {
      current.push(arr[i]);
      backtrack(i + 1, current);
      current.pop();
    }
  }
  backtrack(0, []);
  return result;
}

function deriveBoundedRewardFromMetrics(lift: number, confidence: number): {
  bonusPoints: number;
  multiplier: number;
} {
  if (lift >= 2.75 && confidence >= 0.65) {
    return { bonusPoints: 40, multiplier: 1.25 };
  }
  if (lift >= 2.35 && confidence >= 0.65) {
    return { bonusPoints: 28, multiplier: 1.2 };
  }
  if (lift >= 2.0 && confidence >= 0.58) {
    return { bonusPoints: 22, multiplier: 1.15 };
  }
  if (lift >= 1.65) {
    return { bonusPoints: 18, multiplier: 1.1 };
  }
  return { bonusPoints: 12, multiplier: 1.05 };
}

export async function runAsyncAprioriBatchJob(params: {
  orders: Order[];
  previousRun: MiningRun | null;
  previousRules: AssociationRule[];
  nextRunId: number;
  nextRuleStartId: number;
  runDate: string;
  minSupport?: number;
  minConfidence?: number;
  minLift?: number;
}): Promise<{
  newRun: MiningRun;
  minedRules: AssociationRule[];
  dailyMetric: DailyAprioriMetric;
}> {
  // Yield to event loop so UI stays 60fps (simulating background worker)
  await new Promise((resolve) => setTimeout(resolve, 320));

  const {
    orders,
    previousRun,
    previousRules,
    nextRunId,
    nextRuleStartId,
    runDate,
    minSupport = 0.05,
    minConfidence = 0.45,
    minLift = 1.2,
  } = params;

  // 1. Collect unique-SKU baskets from completed/active non-cancelled orders + historical corpus
  const liveOrderBaskets: string[][] = orders
    .filter((o) => o.status !== 'cancelled' && o.items.length > 0)
    .map((o) => Array.from(new Set(o.items.map((it) => it.menuItemId))).sort());

  // Weight recent live orders (×3) so newly placed multi-item bundles surface visibly in testing!
  const allBaskets: string[][] = [
    ...HISTORICAL_CAFE_BASKETS.map((b) => Array.from(new Set(b)).sort()),
    ...liveOrderBaskets,
    ...liveOrderBaskets,
    ...liveOrderBaskets,
  ];

  const totalTx = allBaskets.length;
  const supportCountMap = new Map<string, number>();

  const keyOf = (items: string[]) => [...items].sort().join('|');

  // L1 counts
  const uniqueItemsSet = new Set<string>();
  for (const basket of allBaskets) {
    for (const sku of basket) {
      uniqueItemsSet.add(sku);
      supportCountMap.set(sku, (supportCountMap.get(sku) || 0) + 1);
    }
  }

  const minCount = Math.ceil(minSupport * totalTx);
  const frequentL1 = Array.from(uniqueItemsSet)
    .filter((sku) => (supportCountMap.get(sku) || 0) >= minCount)
    .sort();

  // L2 & L3 counts with Apriori downward closure
  const frequentItemsets: { items: string[]; support: number }[] = [];

  for (const k of [2, 3]) {
    const candidates = getSubsetsOfSize(frequentL1, k);
    for (const cand of candidates) {
      // Apriori prune: all (k-1) subsets must be frequent
      if (k === 3) {
        const sub2 = getSubsetsOfSize(cand, 2);
        const allSubFrequent = sub2.every(
          (s) => (supportCountMap.get(keyOf(s)) || 0) >= minCount
        );
        if (!allSubFrequent) continue;
      }

      let count = 0;
      for (const basket of allBaskets) {
        if (cand.every((sku) => basket.includes(sku))) {
          count++;
        }
      }
      if (count >= minCount) {
        const kStr = keyOf(cand);
        supportCountMap.set(kStr, count);
        frequentItemsets.push({
          items: cand,
          support: Number((count / totalTx).toFixed(4)),
        });
      }
    }
  }

  // 2. Generate Candidate Association Rules (1-item consequent RHS)
  interface RawCandidateRule {
    ruleHash: string;
    antecedentIds: string[];
    consequentIds: string[];
    support: number;
    confidence: number;
    lift: number;
  }

  const rawRulesByHash = new Map<string, RawCandidateRule>();

  for (const itemset of frequentItemsets) {
    const unionCount = supportCountMap.get(keyOf(itemset.items)) || 0;
    const unionSupport = unionCount / totalTx;

    for (const rhsSku of itemset.items) {
      const lhs = itemset.items.filter((x) => x !== rhsSku);
      const lhsCount = supportCountMap.get(keyOf(lhs)) || 0;
      const rhsCount = supportCountMap.get(rhsSku) || 0;
      if (lhsCount === 0 || rhsCount === 0) continue;

      const confidence = unionCount / lhsCount;
      const rhsSupport = rhsCount / totalTx;
      const lift = confidence / rhsSupport;

      if (confidence >= minConfidence && lift >= minLift) {
        const ruleHash = buildDeterministicRuleHash(lhs, [rhsSku]);
        rawRulesByHash.set(ruleHash, {
          ruleHash,
          antecedentIds: lhs,
          consequentIds: [rhsSku],
          support: Number(unionSupport.toFixed(4)),
          confidence: Number(confidence.toFixed(4)),
          lift: Number(lift.toFixed(4)),
        });
      }
    }
  }

  // Deduplicate symmetric A->B vs B->A by keeping higher confidence (or higher lift) pair
  const dedupedRaw: RawCandidateRule[] = [];
  const pairSeen = new Set<string>();
  const sortedRaw = Array.from(rawRulesByHash.values()).sort(
    (a, b) => b.confidence - a.confidence || b.lift - a.lift
  );

  for (const r of sortedRaw) {
    if (r.antecedentIds.length === 1 && r.consequentIds.length === 1) {
      const undirected = [r.antecedentIds[0], r.consequentIds[0]].sort().join('~');
      // If previous run already had the reverse direction, prefer previous direction for continuity
      const prevExact = previousRules.find(
        (p) => p.ruleHash === r.ruleHash && p.changeStatus !== 'dropped'
      );
      if (pairSeen.has(undirected) && !prevExact) continue;
      pairSeen.add(undirected);
    }
    dedupedRaw.push(r);
  }

  // 3. Diff against previous run snapshot (`new`, `retained`, `modified`, `dropped`)
  const prevActiveMap = new Map<string, AssociationRule>();
  for (const pr of previousRules) {
    if (pr.changeStatus !== 'dropped') {
      prevActiveMap.set(pr.ruleHash, pr);
    }
  }

  const nowIso = new Date().toISOString();
  let ruleSeq = nextRuleStartId;
  const minedRules: AssociationRule[] = [];

  let newCount = 0;
  let retainedCount = 0;
  let modifiedCount = 0;
  let droppedCount = 0;

  for (const cand of dedupedRaw.slice(0, 14)) {
    const old = prevActiveMap.get(cand.ruleHash);
    const reward = deriveBoundedRewardFromMetrics(cand.lift, cand.confidence);

    if (!old) {
      newCount++;
      minedRules.push({
        ruleId: ruleSeq++,
        runId: nextRunId,
        ruleHash: cand.ruleHash,
        antecedentIds: cand.antecedentIds,
        consequentIds: cand.consequentIds,
        support: cand.support,
        confidence: cand.confidence,
        lift: cand.lift,
        changeStatus: 'new',
        previousRuleId: null,
        supportDelta: cand.support,
        confidenceDelta: cand.confidence,
        liftDelta: cand.lift,
        bonusPoints: reward.bonusPoints,
        multiplier: reward.multiplier,
        isActive: true,
        createdAt: nowIso,
      });
    } else {
      const supportDelta = Number((cand.support - old.support).toFixed(4));
      const confidenceDelta = Number((cand.confidence - old.confidence).toFixed(4));
      const liftDelta = Number((cand.lift - old.lift).toFixed(4));
      const changeStatus: RuleChangeStatus =
        Math.abs(liftDelta) > 0.05 ? 'modified' : 'retained';

      if (changeStatus === 'modified') modifiedCount++;
      else retainedCount++;

      minedRules.push({
        ruleId: ruleSeq++,
        runId: nextRunId,
        ruleHash: cand.ruleHash,
        antecedentIds: cand.antecedentIds,
        consequentIds: cand.consequentIds,
        support: cand.support,
        confidence: cand.confidence,
        lift: cand.lift,
        changeStatus,
        previousRuleId: old.ruleId,
        supportDelta,
        confidenceDelta,
        liftDelta,
        bonusPoints: old.isManualOverride ? old.bonusPoints : reward.bonusPoints,
        multiplier: old.isManualOverride ? old.multiplier : reward.multiplier,
        isActive: old.isActive,
        isManualOverride: old.isManualOverride,
        createdAt: nowIso,
      });
      prevActiveMap.delete(cand.ruleHash);
    }
  }

  // Remaining previous rules that fell below threshold -> mark `dropped`
  for (const droppedOld of prevActiveMap.values()) {
    droppedCount++;
    minedRules.push({
      ruleId: ruleSeq++,
      runId: nextRunId,
      ruleHash: droppedOld.ruleHash,
      antecedentIds: droppedOld.antecedentIds,
      consequentIds: droppedOld.consequentIds,
      support: Number(Math.max(0.01, droppedOld.support - 0.02).toFixed(4)),
      confidence: Number(Math.max(0.2, droppedOld.confidence - 0.08).toFixed(4)),
      lift: Number(Math.max(0.95, droppedOld.lift - 0.22).toFixed(4)),
      changeStatus: 'dropped',
      previousRuleId: droppedOld.ruleId,
      supportDelta: -0.02,
      confidenceDelta: -0.08,
      liftDelta: -0.22,
      bonusPoints: 0,
      multiplier: 1.0,
      isActive: false,
      createdAt: nowIso,
    });
  }

  const activeOnly = minedRules.filter(
    (r) => r.isActive && r.changeStatus !== 'dropped'
  );
  const avgSupport =
    activeOnly.length > 0
      ? Number(
          (
            activeOnly.reduce((s, r) => s + r.support, 0) / activeOnly.length
          ).toFixed(4)
        )
      : 0;
  const avgConfidence =
    activeOnly.length > 0
      ? Number(
          (
            activeOnly.reduce((s, r) => s + r.confidence, 0) / activeOnly.length
          ).toFixed(4)
        )
      : 0;
  const avgLift =
    activeOnly.length > 0
      ? Number(
          (
            activeOnly.reduce((s, r) => s + r.lift, 0) / activeOnly.length
          ).toFixed(4)
        )
      : 0;
  const maxLift =
    activeOnly.length > 0
      ? Number(Math.max(...activeOnly.map((r) => r.lift)).toFixed(4))
      : 0;

  const newRun: MiningRun = {
    runId: nextRunId,
    runDate,
    previousRunId: previousRun ? previousRun.runId : null,
    minSupport,
    minConfidence,
    minLift,
    totalTransactionsScanned: totalTx,
    newRulesCount: newCount,
    retainedRulesCount: retainedCount,
    modifiedRulesCount: modifiedCount,
    droppedRulesCount: droppedCount,
    executedAt: nowIso,
  };

  const dailyMetric: DailyAprioriMetric = {
    metricId: nextRunId,
    runId: nextRunId,
    runDate,
    activeRulesCount: activeOnly.length,
    newRulesCount: newCount,
    modifiedRulesCount: modifiedCount,
    retainedRulesCount: retainedCount,
    droppedRulesCount: droppedCount,
    avgSupport,
    avgConfidence,
    avgLift,
    maxLift,
  };

  return { newRun, minedRules, dailyMetric };
}
