# Big D WebApp: Apriori Association Rules, Dynamic Loyalty Points & Oil Price Dynamics Architecture

**Target Project:** `Big_D_WEBAPP`  
**Active Branch:** `Applying-Apriori-Algo`  
**Purpose:** Technical specification and context document for implementing Market Basket Analysis (Apriori algorithm), automated daily rule snapshots, dynamic loyalty points allocation, interactive admin diagram UI, and macro oil-price guardrails.

---

## 1. System Architecture Overview

```
 [ Customer Order / Cart ]               [ Cron / Batch Worker (Daily) ]
            │                                           │
            ▼                                           ▼
 ┌──────────────────────┐                    ┌──────────────────────┐
 │  Precomputed Active  │ ◄─── (Rule Sync) ──┤ Apriori Mining Engine│
 │   Rule Evaluation    │                    │ (mlxtend / python)   │
 └──────────┬───────────┘                    └──────────┬───────────┘
            │                                           │
    (Matches Bundle)                                    ▼
            │                                ┌──────────────────────┐
            ▼                                │ Daily Rule Diffing   │
 ┌──────────────────────┐                    │ & Snapshot Engine    │
 │ Dynamic Loyalty Calc │                    └──────────┬───────────┘
 │ (Bounded Multiplier/ │                               │
 │  Bonus + Oil Cap)    │                               ▼
 └──────────┬───────────┘                    ┌──────────────────────┐
            │                                │  Admin UI Diagrams   │
            ▼                                │  - Association Graph │
 ┌──────────────────────┐                    │  - Daily Rule Diffs  │
 │  Immutable Loyalty   │                    │  - Oil Ticker Chart  │
 │  Ledger Entry        │                    └──────────────────────┘
 └──────────────────────┘
```

### Key Principles
1. **No Synchronous Apriori at Checkout:** The Apriori algorithm runs as an asynchronous micro-batch or scheduled daily job against completed orders. Checkout requests only evaluate lightweight, pre-indexed active rules.
2. **Deterministic & Bounded Loyalty Multipliers:** Dynamic bonus points awarded via discovered rules are bounded by caps to avoid margin erosion and customer confusion.
3. **Daily Snapshots & Diffing:** Daily rule mining compares the current state with the previous run, marking each rule as `new`, `retained`, `modified`, or `dropped` for visualization.
4. **Oil Price Dynamics as Guardrail:** A compact, stock-investor-style oil price mini-chart provides macro context for freight/ingredient cost fluctuations, adjusting point bonus caps rather than directly rewriting catalog prices.

---

## 2. Complete Relational Database Schema (SQL DDL)

This schema supports PostgreSQL and MySQL 8.0+.

```sql
-- ============================================================================
-- 1. CORE CATALOG & ORDER BASKETS
-- ============================================================================

CREATE TABLE users (
    user_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(191) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
    product_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    sku VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL DEFAULT 'beverages',
    price DECIMAL(10, 2) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE orders (
    order_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    status ENUM('pending', 'completed', 'cancelled') DEFAULT 'completed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

CREATE TABLE order_items (
    order_item_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    unit_price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(product_id),
    INDEX idx_order_items_product (product_id),
    INDEX idx_order_items_order (order_id)
);

-- ============================================================================
-- 2. APRIORI MINING RUNS & ASSOCIATION RULES
-- ============================================================================

CREATE TABLE mining_runs (
    run_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    run_date DATE NOT NULL UNIQUE,
    previous_run_id BIGINT NULL,
    min_support DECIMAL(5, 4) NOT NULL,
    min_confidence DECIMAL(5, 4) NOT NULL,
    min_lift DECIMAL(6, 4) NOT NULL,
    total_transactions_scanned INT NOT NULL,
    new_rules_count INT NOT NULL DEFAULT 0,
    retained_rules_count INT NOT NULL DEFAULT 0,
    modified_rules_count INT NOT NULL DEFAULT 0,
    dropped_rules_count INT NOT NULL DEFAULT 0,
    executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (previous_run_id) REFERENCES mining_runs(run_id)
);

CREATE TABLE association_rules (
    rule_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    run_id BIGINT NOT NULL,
    rule_hash VARCHAR(64) NOT NULL,           -- SHA-256(sorted(antecedent_ids) + '->' + sorted(consequent_ids))
    support DECIMAL(5, 4) NOT NULL,
    confidence DECIMAL(5, 4) NOT NULL,
    lift DECIMAL(6, 4) NOT NULL,
    change_status ENUM('new', 'retained', 'modified', 'dropped') NOT NULL DEFAULT 'new',
    previous_rule_id BIGINT NULL,
    support_delta DECIMAL(5, 4) NOT NULL DEFAULT 0.0000,
    confidence_delta DECIMAL(5, 4) NOT NULL DEFAULT 0.0000,
    lift_delta DECIMAL(6, 4) NOT NULL DEFAULT 0.0000,
    bonus_points INT NOT NULL DEFAULT 0,
    multiplier DECIMAL(3, 2) DEFAULT 1.00,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (run_id) REFERENCES mining_runs(run_id),
    INDEX idx_rule_run_hash (run_id, rule_hash),
    INDEX idx_rule_active_lookup (is_active, lift)
);

CREATE TABLE rule_items (
    rule_item_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    rule_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    role ENUM('antecedent', 'consequent') NOT NULL,
    FOREIGN KEY (rule_id) REFERENCES association_rules(rule_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(product_id),
    UNIQUE KEY uk_rule_product_role (rule_id, product_id, role)
);

-- Daily aggregate metrics for fast time-series rendering in Admin UI
CREATE TABLE daily_apriori_metrics (
    metric_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    run_id BIGINT NOT NULL,
    run_date DATE NOT NULL UNIQUE,
    active_rules_count INT NOT NULL,
    avg_support DECIMAL(5, 4) NOT NULL,
    avg_confidence DECIMAL(5, 4) NOT NULL,
    avg_lift DECIMAL(6, 4) NOT NULL,
    max_lift DECIMAL(6, 4) NOT NULL,
    FOREIGN KEY (run_id) REFERENCES mining_runs(run_id)
);

-- ============================================================================
-- 3. DYNAMIC LOYALTY LEDGER & BALANCES
-- ============================================================================

CREATE TABLE loyalty_balances (
    user_id BIGINT PRIMARY KEY,
    current_points INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

CREATE TABLE loyalty_transactions (
    transaction_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    order_id BIGINT NOT NULL,
    rule_id BIGINT NULL,                       -- Linked rule if bonus was dynamic bundle-triggered
    points_delta INT NOT NULL,                 -- Positive for credit, negative for debit
    transaction_type ENUM(
        'base_earn',
        'apriori_bundle_bonus',
        'redemption',
        'manual_adjustment'
    ) NOT NULL,
    notes VARCHAR(255) NULL,                   -- e.g. "Matched Rule #12: Americano + Croissant (+25 pts)"
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    FOREIGN KEY (order_id) REFERENCES orders(order_id),
    FOREIGN KEY (rule_id) REFERENCES association_rules(rule_id),
    INDEX idx_user_ledger_date (user_id, created_at)
);

-- ============================================================================
-- 4. OIL & FUEL PRICE DYNAMICS (INVESTOR TICKER & GUARDRAILS)
-- ============================================================================

CREATE TABLE oil_price_ticks (
    tick_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    recorded_date DATE NOT NULL,
    benchmark_name VARCHAR(50) NOT NULL DEFAULT 'Brent Crude / Local Fuel Index',
    price_value DECIMAL(8, 2) NOT NULL,        -- USD/barrel or local currency/liter
    pct_change_24h DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    trend_status ENUM('sharp_hike', 'moderate_hike', 'stable', 'moderate_drop', 'sharp_drop') NOT NULL DEFAULT 'stable',
    bonus_cap_multiplier DECIMAL(3, 2) NOT NULL DEFAULT 1.00, -- e.g. 0.80 during sharp hikes to protect margins
    source VARCHAR(100) DEFAULT 'Manual / EIA API',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_date_benchmark (recorded_date, benchmark_name)
);
```

---

## 3. Checkout Rule Matching & Bounded Point Calculation

### Rule Lookup Query
When evaluating an active cart at checkout (`CartDrawer.tsx`), fetch matching rules whose antecedent is fully satisfied:

```sql
SELECT 
    r.rule_id,
    r.rule_hash,
    r.bonus_points,
    r.multiplier,
    r.lift,
    r.confidence
FROM association_rules r
JOIN rule_items ri ON r.rule_id = ri.rule_id
WHERE r.is_active = TRUE
  AND ri.role = 'antecedent'
  AND ri.product_id IN (:cart_product_ids)
GROUP BY r.rule_id, r.rule_hash, r.bonus_points, r.multiplier, r.lift, r.confidence
HAVING COUNT(DISTINCT ri.product_id) = (
    SELECT COUNT(*) 
    FROM rule_items 
    WHERE rule_id = r.rule_id AND role = 'antecedent'
)
ORDER BY r.lift DESC
LIMIT 1;
```

### Loyalty Point Formulation with Oil Guardrail
$$\text{Base Points} = \lfloor \text{Order Total} \times \text{Base Rate} \rfloor$$

$$\text{Raw Dynamic Bonus} = \text{Rule Bonus Points} + \lfloor \text{Order Total} \times (\text{Rule Multiplier} - 1.00) \rfloor$$

$$\text{Effective Cap} = \text{Global Max Cap} \times \text{Oil Cap Multiplier}$$

$$\text{Final Loyalty Award} = \text{Base Points} + \min(\text{Raw Dynamic Bonus}, \text{Effective Cap})$$

* During a **sharp fuel hike** ($> +3.5\%$), `bonus_cap_multiplier = 0.80`, keeping bonus points bounded during high operational cost spikes.
* During a **fuel rollback / stable period**, `bonus_cap_multiplier = 1.00`, standard loyalty rates apply.

---

## 4. Admin UI/UX Specification (`BaristaAdminView.tsx`)

### Layout Wireframe
```
+---------------------------------------------------------------------------------------------------------+
| BIG D ADMIN PORTAL - Association Rules & Dynamic Loyalty Control                                        |
+---------------------------------------------------------------------------------------------------------+
| [Date: 2026-12-04 v] [Ref Date: 2026-12-03] [Min Lift: 1.20] [Search SKU/Prod]  | [Oil Status: +2.1% ▲] |
+---------------------------------------------------------------------------------+-----------------------+
| KPI STRIP: Active Rules: 34 | New Today: +5 | Retained: 27 | Dropped: -2 | Avg Lift: 2.14               |
+---------------------------------------------------------+-----------------------------------------------+
| PRIMARY VISUAL AREA (Tabbed)                            | OIL TICKER MINI-CHART (Investor Style)        |
| [ Association Graph ] [ Daily Diff Table ] [ Trend ]    | +-------------------------------------------+ |
|                                                         | | $78.40  +2.1% 24h [SPIKE NOTICE]          | |
|  Node-Link Directed Graph:                              | |       /\_/\                               | |
|  (Caramel Macchiato) =====[Lift 2.6, NEW]====> (Cookie) | |  __.-'     \                            | |
|          \                                              | |             `--- 7-day sparkline        | |
|           \---[Lift 1.7, MOD]---> (Banana Loaf)         | +-------------------------------------------+ |
|                                                         | Effective Loyalty Bonus Cap: 80% (Defensive)  |
|                                                         +-----------------------------------------------+
|                                                         | SELECTED RULE INSPECTOR (#412)                |
|                                                         | LHS: Caramel Macchiato                        |
|                                                         | RHS: Choco Chip Cookie                        |
|                                                         | Support: 0.16 (+0.03) | Conf: 0.72 (+0.08)    |
|                                                         | Lift: 2.60 (+0.42)   | Status: NEW            |
|                                                         | Bonus: +30 pts       | Mult: 1.25x            |
|                                                         | [ Override Points ] [ Disable Rule ]          |
+---------------------------------------------------------+-----------------------------------------------+
```

### UI Component Responsibilities
* **Graph View:** Displays items as nodes and rules as directed edges. Edge thickness reflects **Lift**; edge color/pattern reflects **Change Status** (Green = New, Amber = Modified, Muted/Dashed = Retained, Red = Dropped).
* **Diff Table:** Lists daily changes with side-by-side delta badges (`+0.03` support, `+0.42` lift).
* **Oil Sparkline Widget:** A dark-mode investor ticker showing a 14-day line chart, 24h percentage change, and the active `bonus_cap_multiplier`.
* **Rule Inspector Panel:** Allows immediate manual override or rule deactivation without waiting for tomorrow's batch recalculation.

---

## 5. Daily Batch Diffing Algorithm (Pseudocode)

```python
def process_daily_mining(today_date, prev_run_id):
    # 1. Mine rules from completed order baskets
    current_rules = apriori_mine(orders, min_support=0.05, min_confidence=0.4, min_lift=1.2)
    
    # 2. Fetch previous run rules from database
    prev_rules = db.fetch_rules_by_run(prev_run_id)
    prev_map = {r.rule_hash: r for r in prev_rules}
    
    # 3. Categorize status
    for rule in current_rules:
        h = generate_rule_hash(rule.antecedent, rule.consequent)
        if h not in prev_map:
            rule.change_status = 'new'
            rule.lift_delta = rule.lift
        else:
            old = prev_map[h]
            rule.lift_delta = rule.lift - old.lift
            rule.support_delta = rule.support - old.support
            rule.confidence_delta = rule.confidence - old.confidence
            rule.change_status = 'modified' if abs(rule.lift_delta) > 0.05 else 'retained'
            del prev_map[h]
            
    # Any remaining in prev_map did not meet threshold today -> dropped
    for dropped_rule in prev_map.values():
        insert_as_dropped(dropped_rule, run_id, today_date)
```

---

## 6. Implementation Checklist for `Big_D_WEBAPP`

- [x] Execute SQL schema migrations (`db/migrations/001_apriori_loyalty_oil_schema.sql`) for `mining_runs`, `association_rules`, `rule_items`, `loyalty_balances`, `loyalty_transactions`, and `oil_price_ticks`.
- [x] Add TypeScript interfaces in `src/types/apriori.ts` matching the schema models.
- [x] Create `src/services/loyaltyRuleService.ts` to execute precomputed active rule evaluation against the cart (`CustomerCheckoutTrackAccount.tsx`) and asynchronous batch mining/diffing.
- [x] Add the Stock-Style Oil Ticker component (`src/components/admin/OilPriceTickerWidget.tsx`) in the Admin Portal (`AdminDashboardView` & `AdminAprioriView`).
- [x] Build the interactive Association Graph, Daily Rule Diff Table, and 7-Day Trend view inside `src/components/admin/AdminAprioriView.tsx` (wired into `AdminShell.tsx`).