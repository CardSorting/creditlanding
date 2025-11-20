-- ============================================
-- Prisma Schema Improvements Migration
-- ============================================
-- Date: 2025-11-20
-- Description: Applies best practice improvements to schema
-- Safe to run: Yes (backward compatible, additive only)
-- Estimated time: < 1 minute on small databases

-- ============================================
-- PHASE 1: Add Missing Columns
-- ============================================

-- Add createdAt to credit_wallets (if not exists)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'credit_wallets' AND column_name = 'created_at'
  ) THEN
    ALTER TABLE credit_wallets 
    ADD COLUMN created_at TIMESTAMPTZ(6) DEFAULT NOW() NOT NULL;
    
    RAISE NOTICE 'Added created_at to credit_wallets';
  ELSE
    RAISE NOTICE 'created_at already exists in credit_wallets';
  END IF;
END $$;

-- Add deletedAt to marketplace_listings (if not exists)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'marketplace_listings' AND column_name = 'deleted_at'
  ) THEN
    ALTER TABLE marketplace_listings 
    ADD COLUMN deleted_at TIMESTAMPTZ(6);
    
    RAISE NOTICE 'Added deleted_at to marketplace_listings';
  ELSE
    RAISE NOTICE 'deleted_at already exists in marketplace_listings';
  END IF;
END $$;

-- Add deletedAt to user_designs (if not exists)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_designs' AND column_name = 'deleted_at'
  ) THEN
    ALTER TABLE user_designs 
    ADD COLUMN deleted_at TIMESTAMPTZ(6);
    
    RAISE NOTICE 'Added deleted_at to user_designs';
  ELSE
    RAISE NOTICE 'deleted_at already exists in user_designs';
  END IF;
END $$;

-- ============================================
-- PHASE 2: Create Optimized Indexes
-- ============================================

-- Credit Transactions: Listing-related queries
CREATE INDEX IF NOT EXISTS idx_credit_tx_listing 
ON credit_transactions(related_listing_id);

-- Credit Transactions: Analytics (type + date)
CREATE INDEX IF NOT EXISTS idx_credit_tx_type_date 
ON credit_transactions(type, created_at DESC);

-- Marketplace: Status + Date (covering index)
CREATE INDEX IF NOT EXISTS idx_marketplace_status_date 
ON marketplace_listings(status, created_at DESC);

-- Marketplace: Popular listings (status + sales)
CREATE INDEX IF NOT EXISTS idx_marketplace_popular 
ON marketplace_listings(status, total_sales DESC);

-- Marketplace: Full-text search on title (hash index for exact match)
CREATE INDEX IF NOT EXISTS idx_marketplace_title_search 
ON marketplace_listings USING HASH (title);

-- Marketplace: Soft delete filtering
CREATE INDEX IF NOT EXISTS idx_marketplace_deleted 
ON marketplace_listings(deleted_at);

-- Design Purchases: Seller's sales history
CREATE INDEX IF NOT EXISTS idx_design_purchases_seller 
ON design_set_purchases(seller_id, created_at DESC);

-- Design Purchases: Ownership check
CREATE INDEX IF NOT EXISTS idx_design_purchases_ownership 
ON design_set_purchases(buyer_id, design_set_id);

-- Design Purchases: Idempotency lookup
CREATE INDEX IF NOT EXISTS idx_design_purchases_idempotency 
ON design_set_purchases(idempotency_key);

-- User Designs: Gallery view (covering index)
CREATE INDEX IF NOT EXISTS idx_user_designs_gallery 
ON user_designs(user_id, created_at DESC, variant_type);

-- User Designs: Active designs filter
CREATE INDEX IF NOT EXISTS idx_user_designs_active 
ON user_designs(user_id, deleted_at);

-- User Designs: Soft delete filtering
CREATE INDEX IF NOT EXISTS idx_user_designs_deleted 
ON user_designs(deleted_at);

-- ============================================
-- PHASE 3: Partial Unique Indexes
-- ============================================

-- Ensure only one active listing per design set
CREATE UNIQUE INDEX IF NOT EXISTS ux_active_listing_once 
ON marketplace_listings(design_set_id) 
WHERE status = 'active' AND deleted_at IS NULL;

-- Ensure idempotency key uniqueness (when provided)
CREATE UNIQUE INDEX IF NOT EXISTS ux_purchases_idempotency 
ON design_set_purchases(idempotency_key)
WHERE idempotency_key IS NOT NULL;

-- ============================================
-- PHASE 4: Check Constraints (Optional)
-- ============================================
-- Uncomment if you want database-level validation
-- Note: These may fail if existing data violates constraints

-- Credit wallet balance must be non-negative
-- ALTER TABLE credit_wallets
-- ADD CONSTRAINT chk_credit_wallet_balance_positive
-- CHECK (balance >= 0);

-- Transaction amount cannot be zero
-- ALTER TABLE credit_transactions
-- ADD CONSTRAINT chk_credit_tx_amount_nonzero
-- CHECK (amount != 0);

-- Listing price must be positive and reasonable
-- ALTER TABLE marketplace_listings
-- ADD CONSTRAINT chk_marketplace_price_range
-- CHECK (price_credits > 0 AND price_credits <= 10000);

-- Purchase amount must be positive
-- ALTER TABLE design_set_purchases
-- ADD CONSTRAINT chk_purchase_amount_positive
-- CHECK (credits_spent > 0);

-- ============================================
-- PHASE 5: Verify Migration
-- ============================================

-- Check new columns exist
SELECT 
  table_name,
  column_name,
  data_type,
  is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
  AND (
    (table_name = 'credit_wallets' AND column_name = 'created_at')
    OR (table_name = 'marketplace_listings' AND column_name = 'deleted_at')
    OR (table_name = 'user_designs' AND column_name = 'deleted_at')
  )
ORDER BY table_name, column_name;

-- Check new indexes exist
SELECT 
  schemaname,
  tablename,
  indexname,
  indexdef
FROM pg_indexes
WHERE schemaname = 'public'
  AND indexname LIKE 'idx_%'
  AND (
    indexname LIKE '%credit_tx%'
    OR indexname LIKE '%marketplace%'
    OR indexname LIKE '%design_purchases%'
    OR indexname LIKE '%user_designs%'
  )
ORDER BY tablename, indexname;

-- Check partial unique indexes
SELECT 
  schemaname,
  tablename,
  indexname,
  indexdef
FROM pg_indexes
WHERE schemaname = 'public'
  AND (indexname = 'ux_active_listing_once' OR indexname = 'ux_purchases_idempotency');

-- ============================================
-- COMPLETED
-- ============================================

DO $$ 
BEGIN
  RAISE NOTICE '';
  RAISE NOTICE '=============================================';
  RAISE NOTICE 'Migration completed successfully!';
  RAISE NOTICE '=============================================';
  RAISE NOTICE '';
  RAISE NOTICE 'Next steps:';
  RAISE NOTICE '1. Update Prisma Client: npx prisma generate';
  RAISE NOTICE '2. Update application code to use soft deletes';
  RAISE NOTICE '3. Monitor index usage: SELECT * FROM pg_stat_user_indexes';
  RAISE NOTICE '4. See docs/server/SCHEMA_IMPROVEMENTS_2025.md for details';
  RAISE NOTICE '';
END $$;

