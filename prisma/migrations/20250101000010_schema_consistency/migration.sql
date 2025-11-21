-- Migration: Schema Consistency Improvements
-- Date: 2025-01-15
-- Purpose: Add missing constraints, improve data integrity, and ensure consistency

-- ============================================
-- ADDITIONAL CHECK CONSTRAINTS
-- ============================================

-- Ensure credit wallet balance is non-negative
ALTER TABLE credit_wallets 
DROP CONSTRAINT IF EXISTS chk_credit_wallets_balance_non_negative;

ALTER TABLE credit_wallets 
ADD CONSTRAINT chk_credit_wallets_balance_non_negative 
CHECK (balance >= 0);

-- Ensure transaction amount is non-zero
ALTER TABLE credit_transactions 
DROP CONSTRAINT IF EXISTS chk_credit_transactions_amount_non_zero;

ALTER TABLE credit_transactions 
ADD CONSTRAINT chk_credit_transactions_amount_non_zero 
CHECK (amount != 0);

-- Ensure listing price is positive
ALTER TABLE marketplace_listings 
DROP CONSTRAINT IF EXISTS chk_marketplace_listings_price_positive;

ALTER TABLE marketplace_listings 
ADD CONSTRAINT chk_marketplace_listings_price_positive 
CHECK (price_credits > 0);

-- Ensure stock values are consistent
ALTER TABLE marketplace_listings 
DROP CONSTRAINT IF EXISTS chk_marketplace_listings_stock_consistent;

ALTER TABLE marketplace_listings 
ADD CONSTRAINT chk_marketplace_listings_stock_consistent 
CHECK (
  (stock_limit IS NULL AND stock_available IS NULL) OR
  (stock_limit IS NOT NULL AND stock_limit > 0 AND stock_available IS NOT NULL AND stock_available >= 0 AND stock_available <= stock_limit)
);

-- Ensure total sales is non-negative
ALTER TABLE marketplace_listings 
DROP CONSTRAINT IF EXISTS chk_marketplace_listings_total_sales_non_negative;

ALTER TABLE marketplace_listings 
ADD CONSTRAINT chk_marketplace_listings_total_sales_non_negative 
CHECK (total_sales >= 0);

-- Ensure purchase credits spent is positive
ALTER TABLE design_set_purchases 
DROP CONSTRAINT IF EXISTS chk_design_purchases_credits_positive;

ALTER TABLE design_set_purchases 
ADD CONSTRAINT chk_design_purchases_credits_positive 
CHECK (credits_spent > 0);

-- Ensure token number is positive
ALTER TABLE drop_ownership 
DROP CONSTRAINT IF EXISTS chk_drop_ownership_token_number_positive;

ALTER TABLE drop_ownership 
ADD CONSTRAINT chk_drop_ownership_token_number_positive 
CHECK (token_number > 0);

-- Ensure purchase price is positive
ALTER TABLE drop_ownership 
DROP CONSTRAINT IF EXISTS chk_drop_ownership_purchase_price_positive;

ALTER TABLE drop_ownership 
ADD CONSTRAINT chk_drop_ownership_purchase_price_positive 
CHECK (purchase_price > 0);

-- Ensure transfer owners are different
ALTER TABLE drop_ownership_transfers 
DROP CONSTRAINT IF EXISTS chk_drop_transfers_owners_different;

ALTER TABLE drop_ownership_transfers 
ADD CONSTRAINT chk_drop_transfers_owners_different 
CHECK (from_owner_id != to_owner_id);

-- Ensure transfer price is positive if set
ALTER TABLE drop_ownership_transfers 
DROP CONSTRAINT IF EXISTS chk_drop_transfers_price_positive;

ALTER TABLE drop_ownership_transfers 
ADD CONSTRAINT chk_drop_transfers_price_positive 
CHECK (transfer_price IS NULL OR transfer_price > 0);

-- Ensure listing price is positive
ALTER TABLE drop_ownership_listings 
DROP CONSTRAINT IF EXISTS chk_drop_listings_price_positive;

ALTER TABLE drop_ownership_listings 
ADD CONSTRAINT chk_drop_listings_price_positive 
CHECK (price_credits > 0);

-- Ensure activity price is positive if set
ALTER TABLE drop_ownership_activities 
DROP CONSTRAINT IF EXISTS chk_drop_activities_price_positive;

ALTER TABLE drop_ownership_activities 
ADD CONSTRAINT chk_drop_activities_price_positive 
CHECK (price IS NULL OR price > 0);

-- Ensure tag usage count is non-negative
ALTER TABLE tags 
DROP CONSTRAINT IF EXISTS chk_tags_usage_count_non_negative;

ALTER TABLE tags 
ADD CONSTRAINT chk_tags_usage_count_non_negative 
CHECK (usage_count >= 0);

-- ============================================
-- DEFAULT VALUES FOR CONSISTENCY
-- ============================================

-- Ensure updated_at defaults to created_at if not set
-- (Handled by Prisma @updatedAt, but ensuring consistency)

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON CONSTRAINT chk_credit_wallets_balance_non_negative ON credit_wallets IS 
'Ensures wallet balance never goes negative (application-level enforcement also required)';

COMMENT ON CONSTRAINT chk_marketplace_listings_stock_consistent ON marketplace_listings IS 
'Ensures stock_limit and stock_available are consistent (both NULL for unlimited, or both set with valid values)';

COMMENT ON CONSTRAINT chk_drop_transfers_owners_different ON drop_ownership_transfers IS 
'Ensures transfer is between different owners';

-- ============================================
-- INDEXES FOR CONSTRAINT PERFORMANCE
-- ============================================
-- These indexes help with constraint checking performance

-- Index for stock consistency checks
CREATE INDEX IF NOT EXISTS idx_marketplace_listings_stock_check 
ON marketplace_listings(stock_limit, stock_available) 
WHERE stock_limit IS NOT NULL;

