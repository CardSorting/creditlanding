-- Migration: View Optimization
-- Date: 2025-01-15
-- Purpose: Add indexes on materialized views and optimize view performance

-- ============================================
-- MATERIALIZED VIEW INDEXES
-- ============================================
-- Additional indexes on materialized views for faster queries

-- Seller Performance View Indexes
CREATE INDEX IF NOT EXISTS idx_mv_seller_performance_active_listings 
ON mv_seller_performance(active_listings DESC) 
WHERE active_listings > 0;

CREATE INDEX IF NOT EXISTS idx_mv_seller_performance_total_revenue 
ON mv_seller_performance(total_revenue DESC);

CREATE INDEX IF NOT EXISTS idx_mv_seller_performance_total_sales 
ON mv_seller_performance(total_sales DESC);

CREATE INDEX IF NOT EXISTS idx_mv_seller_performance_last_sale 
ON mv_seller_performance(last_sale_at DESC NULLS LAST);

-- Drop Performance View Indexes
CREATE INDEX IF NOT EXISTS idx_mv_drop_performance_tokens_minted 
ON mv_drop_performance(tokens_minted DESC);

CREATE INDEX IF NOT EXISTS idx_mv_drop_performance_total_revenue 
ON mv_drop_performance(total_revenue DESC);

CREATE INDEX IF NOT EXISTS idx_mv_drop_performance_mint_percentage 
ON mv_drop_performance(mint_percentage DESC NULLS LAST);

CREATE INDEX IF NOT EXISTS idx_mv_drop_performance_first_mint 
ON mv_drop_performance(first_mint_at ASC NULLS LAST);

-- User Collections View Indexes
CREATE INDEX IF NOT EXISTS idx_mv_user_collections_total_tokens 
ON mv_user_collections(total_tokens DESC);

CREATE INDEX IF NOT EXISTS idx_mv_user_collections_total_value 
ON mv_user_collections(total_collection_value DESC);

CREATE INDEX IF NOT EXISTS idx_mv_user_collections_unique_collections 
ON mv_user_collections(unique_collections DESC);

-- Marketplace Daily Activity View Indexes
CREATE INDEX IF NOT EXISTS idx_mv_marketplace_daily_activity_total_volume 
ON mv_marketplace_daily_activity(total_volume DESC);

CREATE INDEX IF NOT EXISTS idx_mv_marketplace_daily_activity_total_purchases 
ON mv_marketplace_daily_activity(total_purchases DESC);

-- ============================================
-- VIEW PERFORMANCE OPTIMIZATION
-- ============================================

-- Create covering index for active listings view common queries
CREATE INDEX IF NOT EXISTS idx_v_active_listings_seller_status 
ON marketplace_listings(seller_id, status, deleted_at, created_at DESC) 
WHERE status = 'active' AND deleted_at IS NULL;

-- Create covering index for user collections view
CREATE INDEX IF NOT EXISTS idx_v_user_collections_owner_acquired 
ON drop_ownership(owner_id, acquired_at DESC, listing_id);

-- ============================================
-- QUERY PERFORMANCE MONITORING VIEWS
-- ============================================

-- View for monitoring slow queries (requires pg_stat_statements extension)
CREATE OR REPLACE VIEW v_slow_queries AS
SELECT 
  query,
  calls,
  total_exec_time,
  mean_exec_time,
  max_exec_time,
  min_exec_time,
  stddev_exec_time,
  ROUND(100.0 * shared_blks_hit / NULLIF(shared_blks_hit + shared_blks_read, 0), 2) as cache_hit_ratio
FROM pg_stat_statements
WHERE mean_exec_time > 100 -- Queries taking more than 100ms on average
ORDER BY mean_exec_time DESC
LIMIT 50;

-- View for monitoring index usage
CREATE OR REPLACE VIEW v_index_usage_stats AS
SELECT 
  schemaname,
  tablename,
  indexname,
  idx_scan as index_scans,
  idx_tup_read as tuples_read,
  idx_tup_fetch as tuples_fetched,
  pg_size_pretty(pg_relation_size(indexrelid)) as index_size,
  CASE 
    WHEN idx_scan = 0 THEN 'UNUSED'
    WHEN idx_scan < 100 THEN 'LOW'
    WHEN idx_scan < 1000 THEN 'MEDIUM'
    ELSE 'HIGH'
  END as usage_level
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
ORDER BY idx_scan DESC;

-- View for monitoring table sizes and statistics
CREATE OR REPLACE VIEW v_table_statistics AS
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as total_size,
  pg_size_pretty(pg_relation_size(schemaname||'.'||tablename)) as table_size,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename) - pg_relation_size(schemaname||'.'||tablename)) as indexes_size,
  n_live_tup as row_count,
  n_dead_tup as dead_rows,
  last_vacuum,
  last_autovacuum,
  last_analyze,
  last_autoanalyze
FROM pg_stat_user_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- View for monitoring function performance
CREATE OR REPLACE VIEW v_function_performance AS
SELECT 
  schemaname,
  funcname,
  calls,
  total_time,
  mean_time,
  self_time,
  CASE 
    WHEN calls = 0 THEN 0
    ELSE ROUND(total_time / calls, 2)
  END as avg_time_per_call
FROM pg_stat_user_functions
WHERE schemaname = 'public'
ORDER BY total_time DESC;

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON VIEW v_slow_queries IS 'Monitor slow queries (requires pg_stat_statements extension)';
COMMENT ON VIEW v_index_usage_stats IS 'Monitor index usage and identify unused indexes';
COMMENT ON VIEW v_table_statistics IS 'Monitor table sizes, row counts, and maintenance statistics';
COMMENT ON VIEW v_function_performance IS 'Monitor database function performance';

-- ============================================
-- NOTES
-- ============================================
-- To enable pg_stat_statements extension:
-- CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
--
-- To reset statistics:
-- SELECT pg_stat_statements_reset();
--
-- Monitor these views regularly to identify optimization opportunities

