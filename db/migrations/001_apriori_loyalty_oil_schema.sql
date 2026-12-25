-- ============================================================================
-- Big D. Coffee & Tea Hub — Apriori Association Rules, Dynamic Loyalty Ledger
-- & Macro Oil Price Guardrail Schema Migration
-- Branch: Applying-Apriori-Algo
-- Compatible with MySQL 8.0+ / MariaDB (adaptable to PostgreSQL)
-- ============================================================================

-- 1. CORE CATALOG & ORDER BASKETS
CREATE TABLE IF NOT EXISTS users (
    user_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(191) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
    product_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    sku VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL DEFAULT 'beverages',
    price DECIMAL(10, 2) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
    order_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    status ENUM('pending', 'completed', 'cancelled') DEFAULT 'completed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

CREATE TABLE IF NOT EXISTS order_items (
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

-- 2. APRIORI MINING RUNS & PRECOMPUTED ASSOCIATION RULES
CREATE TABLE IF NOT EXISTS mining_runs (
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

CREATE TABLE IF NOT EXISTS association_rules (
    rule_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    run_id BIGINT NOT NULL,
    rule_hash VARCHAR(64) NOT NULL,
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

CREATE TABLE IF NOT EXISTS rule_items (
    rule_item_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    rule_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    role ENUM('antecedent', 'consequent') NOT NULL,
    FOREIGN KEY (rule_id) REFERENCES association_rules(rule_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(product_id),
    UNIQUE KEY uk_rule_product_role (rule_id, product_id, role)
);

CREATE TABLE IF NOT EXISTS daily_apriori_metrics (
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

-- 3. DYNAMIC LOYALTY LEDGER & BALANCES
CREATE TABLE IF NOT EXISTS loyalty_balances (
    user_id BIGINT PRIMARY KEY,
    current_points INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

CREATE TABLE IF NOT EXISTS loyalty_transactions (
    transaction_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    order_id BIGINT NOT NULL,
    rule_id BIGINT NULL,
    points_delta INT NOT NULL,
    transaction_type ENUM(
        'base_earn',
        'apriori_bundle_bonus',
        'redemption',
        'manual_adjustment'
    ) NOT NULL,
    notes VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    FOREIGN KEY (order_id) REFERENCES orders(order_id),
    FOREIGN KEY (rule_id) REFERENCES association_rules(rule_id),
    INDEX idx_user_ledger_date (user_id, created_at)
);

-- 4. OIL & FUEL PRICE DYNAMICS (INVESTOR TICKER & GUARDRAILS)
CREATE TABLE IF NOT EXISTS oil_price_ticks (
    tick_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    recorded_date DATE NOT NULL,
    benchmark_name VARCHAR(50) NOT NULL DEFAULT 'Brent Crude / Local Fuel Index',
    price_value DECIMAL(8, 2) NOT NULL,
    pct_change_24h DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    trend_status ENUM('sharp_hike', 'moderate_hike', 'stable', 'moderate_drop', 'sharp_drop') NOT NULL DEFAULT 'stable',
    bonus_cap_multiplier DECIMAL(3, 2) NOT NULL DEFAULT 1.00,
    source VARCHAR(100) DEFAULT 'EIA / DOE PH Fuel Monitor',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_date_benchmark (recorded_date, benchmark_name)
);
