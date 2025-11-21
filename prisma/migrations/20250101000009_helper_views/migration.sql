-- Migration: Helper Views for Common Queries
-- Date: 2025-01-15
-- Purpose: Create reusable views for common query patterns to reduce code duplication

-- ============================================
-- ACTIVE LISTINGS VIEW
-- ============================================
-- Simplified view of active, non-deleted listings

CREATE OR REPLACE VIEW v_active_listings AS
SELECT 
  ml.*,
  COUNT(DISTINCT dsp.id) as purchase_count,
  COALESCE(SUM(dsp.credits_spent), 0) as total_revenue,
  CASE 
    WHEN ml.stock_limit IS NULL THEN TRUE
    ELSE COALESCE(ml.stock_available, 0) > 0
  END as has_stock,
  CASE 
    WHEN ml.is_drop = TRUE THEN 
      CASE 
        WHEN ml.stock_limit IS NOT NULL AND ml.stock_available IS NOT NULL AND ml.stock_available <= 0 THEN 'ended'
        WHEN ml.drop_end_time IS NOT NULL AND NOW() > ml.drop_end_time THEN 'ended'
        WHEN ml.drop_start_time IS NOT NULL AND NOW() >= ml.drop_start_time THEN 'live'
        ELSE 'upcoming'
      END
    ELSE NULL
  END as calculated_drop_status
FROM marketplace_listings ml
LEFT JOIN design_set_purchases dsp ON dsp.listing_id = ml.id
WHERE ml.status = 'active'
  AND ml.deleted_at IS NULL
GROUP BY ml.id;

-- ============================================
-- USER COLLECTIONS VIEW
-- ============================================
-- User's drop collection with listing details

CREATE OR REPLACE VIEW v_user_collections AS
SELECT 
  do.id as ownership_id,
  do.owner_id,
  do.token_number,
  do.acquired_at,
  do.purchase_price,
  ml.id as listing_id,
  ml.design_set_id,
  ml.title as listing_title,
  ml.drop_collection_name,
  ml.drop_rarity,
  ml.drop_traits,
  ml.seller_id,
  ml.seller_handle
FROM drop_ownership do
INNER JOIN marketplace_listings ml ON ml.id = do.listing_id
WHERE ml.deleted_at IS NULL;

-- ============================================
-- SELLER LISTINGS VIEW
-- ============================================
-- Seller's listings with aggregated statistics

CREATE OR REPLACE VIEW v_seller_listings AS
SELECT 
  ml.*,
  COUNT(DISTINCT dsp.id) as total_sales,
  COALESCE(SUM(dsp.credits_spent), 0) as total_revenue,
  COALESCE(AVG(dsp.credits_spent), 0) as avg_sale_price,
  MIN(dsp.created_at) as first_sale_at,
  MAX(dsp.created_at) as last_sale_at,
  COUNT(DISTINCT CASE WHEN dsp.created_at >= NOW() - INTERVAL '7 days' THEN dsp.id END) as sales_last_7_days,
  COUNT(DISTINCT CASE WHEN dsp.created_at >= NOW() - INTERVAL '30 days' THEN dsp.id END) as sales_last_30_days
FROM marketplace_listings ml
LEFT JOIN design_set_purchases dsp ON dsp.listing_id = ml.id
WHERE ml.deleted_at IS NULL
GROUP BY ml.id;

-- ============================================
-- USER TRANSACTIONS VIEW
-- ============================================
-- User transactions with related listing details

CREATE OR REPLACE VIEW v_user_transactions AS
SELECT 
  ct.*,
  ml.title as listing_title,
  ml.seller_id as listing_seller_id,
  ml.seller_handle as listing_seller_handle,
  CASE 
    WHEN ct.type = 'purchase_debit' THEN 'Purchase'
    WHEN ct.type = 'sale_credit' THEN 'Sale'
    WHEN ct.type = 'credit_grant' THEN 'Grant'
    WHEN ct.type = 'refund' THEN 'Refund'
    ELSE ct.type
  END as type_display
FROM credit_transactions ct
LEFT JOIN marketplace_listings ml ON ml.id = ct.related_listing_id;

-- ============================================
-- DROP COLLECTIONS VIEW
-- ============================================
-- Drop collections with aggregated statistics

CREATE OR REPLACE VIEW v_drop_collections AS
SELECT 
  ml.drop_collection_name,
  COUNT(DISTINCT ml.id) as total_drops,
  COUNT(DISTINCT CASE WHEN ml.drop_status = 'live' THEN ml.id END) as live_drops,
  COUNT(DISTINCT CASE WHEN ml.drop_status = 'upcoming' THEN ml.id END) as upcoming_drops,
  COUNT(DISTINCT CASE WHEN ml.drop_status = 'ended' THEN ml.id END) as ended_drops,
  COUNT(DISTINCT do.id) as total_tokens_minted,
  COALESCE(SUM(do.purchase_price), 0) as total_collection_revenue,
  COALESCE(AVG(do.purchase_price), 0) as avg_mint_price,
  MIN(ml.drop_start_time) as first_drop_at,
  MAX(ml.drop_start_time) as last_drop_at
FROM marketplace_listings ml
LEFT JOIN drop_ownership do ON do.listing_id = ml.id
WHERE ml.is_drop = TRUE
  AND ml.drop_collection_name IS NOT NULL
  AND ml.deleted_at IS NULL
GROUP BY ml.drop_collection_name;

-- ============================================
-- POPULAR LISTINGS VIEW
-- ============================================
-- Popular listings ranked by sales and revenue

CREATE OR REPLACE VIEW v_popular_listings AS
SELECT 
  ml.*,
  COUNT(DISTINCT dsp.id) as sales_count,
  COALESCE(SUM(dsp.credits_spent), 0) as total_revenue,
  COALESCE(AVG(dsp.credits_spent), 0) as avg_price,
  COUNT(DISTINCT CASE WHEN dsp.created_at >= NOW() - INTERVAL '7 days' THEN dsp.id END) as recent_sales,
  RANK() OVER (ORDER BY COUNT(DISTINCT dsp.id) DESC) as popularity_rank
FROM marketplace_listings ml
LEFT JOIN design_set_purchases dsp ON dsp.listing_id = ml.id
WHERE ml.status = 'active'
  AND ml.deleted_at IS NULL
GROUP BY ml.id;

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON VIEW v_active_listings IS 'Active listings with purchase statistics and stock status';
COMMENT ON VIEW v_user_collections IS 'User drop collections with listing details';
COMMENT ON VIEW v_seller_listings IS 'Seller listings with aggregated sales statistics';
COMMENT ON VIEW v_user_transactions IS 'User transactions with related listing information';
COMMENT ON VIEW v_drop_collections IS 'Drop collections with aggregated statistics';
COMMENT ON VIEW v_popular_listings IS 'Popular listings ranked by sales and revenue';

