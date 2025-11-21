-- Migration: Advanced Database Features
-- Date: 2025-01-15
-- Purpose: Add materialized views, full-text search integration, and analytics optimizations

-- ============================================
-- FULL-TEXT SEARCH INDEXES (GIN)
-- ============================================
-- These indexes significantly improve search query performance
-- Already implemented but ensuring they're documented and optimized

-- Create GIN index for full-text search on title
CREATE INDEX IF NOT EXISTS idx_marketplace_title_fts 
ON marketplace_listings USING GIN (to_tsvector('english', title));

-- Create GIN index for full-text search on description
CREATE INDEX IF NOT EXISTS idx_marketplace_description_fts 
ON marketplace_listings USING GIN (to_tsvector('english', COALESCE(description, '')));

-- Create composite GIN index for combined title + description search
CREATE INDEX IF NOT EXISTS idx_marketplace_title_desc_fts 
ON marketplace_listings USING GIN (
  to_tsvector('english', 
    COALESCE(title, '') || ' ' || COALESCE(description, '')
  )
);

-- ============================================
-- MATERIALIZED VIEWS FOR ANALYTICS
-- ============================================

-- Seller Performance Analytics View
-- Aggregates seller statistics for dashboard and analytics
CREATE MATERIALIZED VIEW IF NOT EXISTS mv_seller_performance AS
SELECT 
  ml.seller_id,
  ml.seller_handle,
  COUNT(DISTINCT ml.id) as total_listings,
  COUNT(DISTINCT CASE WHEN ml.status = 'active' THEN ml.id END) as active_listings,
  COUNT(DISTINCT CASE WHEN ml.is_drop = true THEN ml.id END) as drop_listings,
  COALESCE(SUM(dsp.credits_spent), 0) as total_revenue,
  COUNT(DISTINCT dsp.id) as total_sales,
  COALESCE(AVG(dsp.credits_spent), 0) as avg_sale_price,
  MAX(dsp.created_at) as last_sale_at,
  MIN(ml.created_at) as first_listing_at
FROM marketplace_listings ml
LEFT JOIN design_set_purchases dsp ON dsp.listing_id = ml.id
WHERE ml.deleted_at IS NULL
GROUP BY ml.seller_id, ml.seller_handle;

-- Create index on materialized view for fast lookups
CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_seller_performance_seller_id 
ON mv_seller_performance(seller_id);

CREATE INDEX IF NOT EXISTS idx_mv_seller_performance_revenue 
ON mv_seller_performance(total_revenue DESC);

CREATE INDEX IF NOT EXISTS idx_mv_seller_performance_sales 
ON mv_seller_performance(total_sales DESC);

-- Drop Performance Analytics View
-- Aggregates drop statistics for collection analytics
CREATE MATERIALIZED VIEW IF NOT EXISTS mv_drop_performance AS
SELECT 
  ml.id as listing_id,
  ml.design_set_id,
  ml.drop_collection_name,
  ml.drop_rarity,
  ml.stock_limit,
  COUNT(DISTINCT do.id) as tokens_minted,
  COUNT(DISTINCT CASE WHEN do.owner_id != ml.seller_id THEN do.id END) as tokens_sold,
  COALESCE(SUM(do.purchase_price), 0) as total_revenue,
  COALESCE(AVG(do.purchase_price), 0) as avg_mint_price,
  MIN(do.acquired_at) as first_mint_at,
  MAX(do.acquired_at) as last_mint_at,
  CASE 
    WHEN ml.stock_limit IS NOT NULL THEN 
      ROUND((COUNT(DISTINCT do.id)::numeric / ml.stock_limit::numeric) * 100, 2)
    ELSE NULL
  END as mint_percentage
FROM marketplace_listings ml
LEFT JOIN drop_ownership do ON do.listing_id = ml.id
WHERE ml.is_drop = true AND ml.deleted_at IS NULL
GROUP BY ml.id, ml.design_set_id, ml.drop_collection_name, ml.drop_rarity, ml.stock_limit;

-- Create index on materialized view
CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_drop_performance_listing_id 
ON mv_drop_performance(listing_id);

CREATE INDEX IF NOT EXISTS idx_mv_drop_performance_collection 
ON mv_drop_performance(drop_collection_name) WHERE drop_collection_name IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_mv_drop_performance_rarity 
ON mv_drop_performance(drop_rarity) WHERE drop_rarity IS NOT NULL;

-- User Collection Analytics View
-- Aggregates user collection statistics
CREATE MATERIALIZED VIEW IF NOT EXISTS mv_user_collections AS
SELECT 
  do.owner_id,
  COUNT(DISTINCT do.id) as total_tokens,
  COUNT(DISTINCT do.listing_id) as unique_drops,
  COUNT(DISTINCT ml.drop_collection_name) as unique_collections,
  COALESCE(SUM(do.purchase_price), 0) as total_collection_value,
  COALESCE(AVG(do.purchase_price), 0) as avg_token_value,
  COUNT(DISTINCT CASE WHEN ml.drop_rarity = 'legendary' THEN do.id END) as legendary_count,
  COUNT(DISTINCT CASE WHEN ml.drop_rarity = 'epic' THEN do.id END) as epic_count,
  COUNT(DISTINCT CASE WHEN ml.drop_rarity = 'rare' THEN do.id END) as rare_count,
  COUNT(DISTINCT CASE WHEN ml.drop_rarity = 'uncommon' THEN do.id END) as uncommon_count,
  COUNT(DISTINCT CASE WHEN ml.drop_rarity = 'common' THEN do.id END) as common_count,
  MIN(do.acquired_at) as first_acquisition_at,
  MAX(do.acquired_at) as last_acquisition_at
FROM drop_ownership do
INNER JOIN marketplace_listings ml ON ml.id = do.listing_id
GROUP BY do.owner_id;

-- Create index on materialized view
CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_user_collections_owner_id 
ON mv_user_collections(owner_id);

CREATE INDEX IF NOT EXISTS idx_mv_user_collections_value 
ON mv_user_collections(total_collection_value DESC);

-- Marketplace Activity Summary View
-- Daily marketplace activity summary for analytics
CREATE MATERIALIZED VIEW IF NOT EXISTS mv_marketplace_daily_activity AS
SELECT 
  DATE(dsp.created_at) as activity_date,
  COUNT(DISTINCT dsp.id) as total_purchases,
  COUNT(DISTINCT dsp.buyer_id) as unique_buyers,
  COUNT(DISTINCT dsp.seller_id) as unique_sellers,
  COUNT(DISTINCT dsp.listing_id) as unique_listings_sold,
  COALESCE(SUM(dsp.credits_spent), 0) as total_volume,
  COALESCE(AVG(dsp.credits_spent), 0) as avg_purchase_price,
  COUNT(DISTINCT CASE WHEN ml.is_drop = true THEN dsp.id END) as drop_purchases,
  COUNT(DISTINCT CASE WHEN ml.is_drop = false THEN dsp.id END) as regular_purchases
FROM design_set_purchases dsp
INNER JOIN marketplace_listings ml ON ml.id = dsp.listing_id
GROUP BY DATE(dsp.created_at);

-- Create index on materialized view
CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_marketplace_daily_activity_date 
ON mv_marketplace_daily_activity(activity_date DESC);

-- ============================================
-- REFRESH FUNCTIONS
-- ============================================

-- Function to refresh all materialized views
CREATE OR REPLACE FUNCTION refresh_all_analytics_views()
RETURNS void AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_seller_performance;
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_drop_performance;
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_user_collections;
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_marketplace_daily_activity;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON MATERIALIZED VIEW mv_seller_performance IS 'Aggregated seller performance metrics for dashboard and analytics';
COMMENT ON MATERIALIZED VIEW mv_drop_performance IS 'Aggregated drop collection statistics and mint analytics';
COMMENT ON MATERIALIZED VIEW mv_user_collections IS 'User collection statistics including rarity breakdown';
COMMENT ON MATERIALIZED VIEW mv_marketplace_daily_activity IS 'Daily marketplace activity summary for time-series analytics';
COMMENT ON FUNCTION refresh_all_analytics_views() IS 'Refreshes all analytics materialized views concurrently';

-- ============================================
-- NOTES
-- ============================================
-- Materialized views should be refreshed periodically:
-- - For real-time analytics: Refresh every 5-15 minutes
-- - For daily reports: Refresh once per day
-- - Use CONCURRENTLY to avoid blocking reads during refresh
--
-- Example refresh schedule (using pg_cron or application scheduler):
-- SELECT cron.schedule('refresh-analytics', '*/10 * * * *', 'SELECT refresh_all_analytics_views()');
--
-- Initial refresh:
-- SELECT refresh_all_analytics_views();

