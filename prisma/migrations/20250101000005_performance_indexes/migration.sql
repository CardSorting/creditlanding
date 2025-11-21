-- Migration: Performance Indexes for Common Query Patterns
-- Date: 2025-01-15
-- Purpose: Add composite indexes to improve query performance and reduce friction
-- These indexes optimize common query patterns identified in the codebase

-- ============================================
-- CREDITS DOMAIN INDEXES
-- ============================================

-- Composite: User + type queries (for daily claim validation, etc.)
CREATE INDEX IF NOT EXISTS idx_credit_tx_user_type_date 
ON credit_transactions(user_id, type, created_at DESC);

-- Composite: Counterparty queries (for transaction history between users)
CREATE INDEX IF NOT EXISTS idx_credit_tx_counterparty 
ON credit_transactions(user_id, counterparty_id, created_at DESC);

-- ============================================
-- MARKETPLACE DOMAIN INDEXES
-- ============================================

-- Composite: Seller + status (for seller dashboard queries)
CREATE INDEX IF NOT EXISTS idx_marketplace_seller_status 
ON marketplace_listings(seller_id, status, created_at DESC);

-- Composite: Active + non-deleted listings (common query pattern)
CREATE INDEX IF NOT EXISTS idx_marketplace_active_non_deleted 
ON marketplace_listings(status, deleted_at, created_at DESC) 
WHERE status = 'active' AND deleted_at IS NULL;

-- Composite: Price range queries for active listings
CREATE INDEX IF NOT EXISTS idx_marketplace_price_range 
ON marketplace_listings(status, price_credits, created_at DESC) 
WHERE status = 'active';

-- Composite: Seller drops (for seller drops page)
CREATE INDEX IF NOT EXISTS idx_marketplace_seller_drops 
ON marketplace_listings(seller_id, is_drop, drop_status, drop_start_time DESC) 
WHERE is_drop = true;

-- Composite: Active drops with stock (for purchase queries)
CREATE INDEX IF NOT EXISTS idx_marketplace_drops_purchasable 
ON marketplace_listings(is_drop, drop_status, stock_available, drop_start_time ASC) 
WHERE is_drop = true AND drop_status = 'live' AND stock_available > 0;

-- Composite: Buyer + listing (for purchase validation)
CREATE INDEX IF NOT EXISTS idx_design_purchases_buyer_listing 
ON design_set_purchases(buyer_id, listing_id);

-- Composite: Seller + listing (for sales analytics)
CREATE INDEX IF NOT EXISTS idx_design_purchases_seller_listing 
ON design_set_purchases(seller_id, listing_id, created_at DESC);

-- ============================================
-- USER DOMAIN INDEXES
-- ============================================

-- Composite: Active designs by set (for listing creation validation)
CREATE INDEX IF NOT EXISTS idx_user_designs_active_set 
ON user_designs(user_id, design_set_id, deleted_at) 
WHERE deleted_at IS NULL;

-- Composite: Designs by set and variant (for set management)
CREATE INDEX IF NOT EXISTS idx_user_designs_set_variant 
ON user_designs(design_set_id, variant_type, deleted_at) 
WHERE deleted_at IS NULL;

-- ============================================
-- DROPS DOMAIN INDEXES
-- ============================================

-- Composite: Owner + listing + acquired date (for collection stats)
CREATE INDEX IF NOT EXISTS idx_drop_ownership_owner_listing_date 
ON drop_ownership(owner_id, listing_id, acquired_at DESC);

-- Composite: Listing + token number (for mint order queries)
CREATE INDEX IF NOT EXISTS idx_drop_ownership_listing_token 
ON drop_ownership(listing_id, token_number ASC);

-- Composite: User transfer history (both sent and received)
CREATE INDEX IF NOT EXISTS idx_drop_transfer_bidirectional 
ON drop_ownership_transfers(from_owner_id, to_owner_id, transferred_at DESC);

-- Composite: Ownership + type (for activity queries)
CREATE INDEX IF NOT EXISTS idx_drop_transfer_ownership_type 
ON drop_ownership_transfers(ownership_id, transfer_type, transferred_at DESC);

-- Composite: Seller + status + created (for seller dashboard)
CREATE INDEX IF NOT EXISTS idx_drop_listing_seller_status 
ON drop_ownership_listings(seller_id, status, created_at DESC);

-- Composite: Active listings sorted by price (for marketplace browsing)
CREATE INDEX IF NOT EXISTS idx_drop_listing_active_price 
ON drop_ownership_listings(status, price_credits ASC, created_at DESC) 
WHERE status = 'active';

-- Composite: Ownership + type (for filtered activity feeds)
CREATE INDEX IF NOT EXISTS idx_drop_activity_ownership_type 
ON drop_ownership_activities(ownership_id, activity_type, created_at DESC);

-- Composite: Actor + type (for user activity analytics)
CREATE INDEX IF NOT EXISTS idx_drop_activity_actor_type 
ON drop_ownership_activities(actor_id, activity_type, created_at DESC);

-- Add comments
COMMENT ON INDEX idx_credit_tx_user_type_date IS 'Optimizes daily claim validation and type-filtered transaction queries';
COMMENT ON INDEX idx_marketplace_seller_status IS 'Optimizes seller dashboard queries filtering by status';
COMMENT ON INDEX idx_marketplace_active_non_deleted IS 'Optimizes common active listing queries excluding soft-deleted items';
COMMENT ON INDEX idx_marketplace_drops_purchasable IS 'Optimizes drop purchase queries for live drops with available stock';

