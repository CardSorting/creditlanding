-- ============================================
-- Drop System Performance Improvements Migration
-- ============================================
-- Date: 2025-01-16
-- Purpose: Performance optimizations for drop system
-- Includes: Indexes, materialized views, pre-computed rarity scores table
-- ============================================

-- ============================================
-- 1. PRE-COMPUTED RARITY SCORES TABLE
-- ============================================
-- Stores pre-computed rarity scores for fast lookup
-- Updated via background job instead of calculating on-demand

CREATE TABLE IF NOT EXISTS drop_rarity_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token_id UUID NOT NULL UNIQUE REFERENCES drop_ownership(id) ON DELETE CASCADE,
  listing_id UUID NOT NULL REFERENCES marketplace_listings(id) ON DELETE CASCADE,
  token_number INTEGER NOT NULL,
  rarity_score DECIMAL(10,2) NOT NULL,
  overall_rank INTEGER NOT NULL,
  trait_rarity JSONB NOT NULL DEFAULT '{}'::jsonb,
  calculated_at TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT chk_rarity_score_non_negative CHECK (rarity_score >= 0),
  CONSTRAINT chk_rank_positive CHECK (overall_rank > 0)
);

-- Indexes for rarity scores table
CREATE INDEX IF NOT EXISTS idx_rarity_scores_listing ON drop_rarity_scores(listing_id);
CREATE INDEX IF NOT EXISTS idx_rarity_scores_token ON drop_rarity_scores(token_id);
CREATE INDEX IF NOT EXISTS idx_rarity_scores_rank ON drop_rarity_scores(listing_id, rarity_score DESC);
CREATE INDEX IF NOT EXISTS idx_rarity_scores_calculated ON drop_rarity_scores(calculated_at DESC);

-- ============================================
-- 2. ADDITIONAL INDEXES FOR PERFORMANCE
-- ============================================

-- Optimize activity feed queries
CREATE INDEX IF NOT EXISTS idx_activity_ownership_time 
ON drop_ownership_activities(ownership_id, created_at DESC)
WHERE ownership_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_activity_user_time 
ON drop_ownership_activities(actor_id, created_at DESC)
WHERE actor_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_activity_type_time 
ON drop_ownership_activities(activity_type, created_at DESC);

-- Optimize transfer history queries
CREATE INDEX IF NOT EXISTS idx_transfer_ownership_time 
ON drop_ownership_transfers(ownership_id, transferred_at DESC);

CREATE INDEX IF NOT EXISTS idx_transfer_from_owner_time 
ON drop_ownership_transfers(from_owner_id, transferred_at DESC)
WHERE from_owner_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_transfer_to_owner_time 
ON drop_ownership_transfers(to_owner_id, transferred_at DESC)
WHERE to_owner_id IS NOT NULL;

-- Optimize user collection queries
CREATE INDEX IF NOT EXISTS idx_ownership_user_acquired 
ON drop_ownership(owner_id, acquired_at DESC)
WHERE owner_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_ownership_listing_token 
ON drop_ownership(listing_id, token_number ASC);

-- Composite index for collection queries with filters
CREATE INDEX IF NOT EXISTS idx_ownership_user_listing 
ON drop_ownership(owner_id, listing_id, acquired_at DESC);

-- ============================================
-- 3. MATERIALIZED VIEW FOR COLLECTION ANALYTICS
-- ============================================
-- Pre-computed analytics for fast lookup
-- Refresh periodically via cron job or background worker

CREATE MATERIALIZED VIEW IF NOT EXISTS drop_collection_analytics_mv AS
SELECT 
  "do".listing_id,
  COUNT(DISTINCT "do".id) as total_tokens,
  COUNT(DISTINCT "do".owner_id) as total_owners,
  AVG("do".purchase_price) as average_price,
  SUM("do".purchase_price) as total_volume,
  COUNT(DISTINCT dot.id) FILTER (WHERE dot.transfer_type = 'sale') as sales_count,
  jsonb_object_agg(
    ml.drop_rarity, 
    COUNT(*)::text
  ) FILTER (WHERE ml.drop_rarity IS NOT NULL) as rarity_distribution,
  jsonb_object_agg(
    ml.drop_collection_name,
    COUNT(*)::text
  ) FILTER (WHERE ml.drop_collection_name IS NOT NULL) as collection_distribution,
  MAX("do".acquired_at) as last_purchase_at,
  MIN("do".acquired_at) as first_purchase_at,
  CURRENT_TIMESTAMP as last_updated
FROM drop_ownership "do"
INNER JOIN marketplace_listings ml ON "do".listing_id = ml.id
LEFT JOIN drop_ownership_transfers dot ON "do".id = dot.ownership_id
WHERE ml.is_drop = true
GROUP BY "do".listing_id;

-- Unique index on materialized view
CREATE UNIQUE INDEX IF NOT EXISTS idx_collection_analytics_listing 
ON drop_collection_analytics_mv(listing_id);

-- Index for refresh queries
CREATE INDEX IF NOT EXISTS idx_collection_analytics_updated 
ON drop_collection_analytics_mv(last_updated DESC);

-- ============================================
-- 4. FUNCTION TO REFRESH MATERIALIZED VIEW
-- ============================================

CREATE OR REPLACE FUNCTION refresh_drop_collection_analytics()
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY drop_collection_analytics_mv;
END;
$$;

-- ============================================
-- 5. FUNCTION TO CALCULATE RARITY SCORE FOR TOKEN
-- ============================================
-- Helper function for background job to calculate rarity scores

CREATE OR REPLACE FUNCTION calculate_token_rarity_score(
  p_token_id UUID,
  p_listing_id UUID
)
RETURNS TABLE (
  rarity_score DECIMAL(10,2),
  overall_rank INTEGER,
  trait_rarity JSONB
)
LANGUAGE plpgsql
AS $$
DECLARE
  v_token_traits JSONB;
  v_all_tokens JSONB;
  v_total_tokens INTEGER;
  v_trait_frequencies JSONB := '{}'::jsonb;
  v_trait_rarity JSONB := '{}'::jsonb;
  v_total_score DECIMAL(10,2) := 0;
  v_rank INTEGER;
BEGIN
  -- Get token traits
  SELECT ml.drop_traits INTO v_token_traits
  FROM drop_ownership "do"
  INNER JOIN marketplace_listings ml ON "do".listing_id = ml.id
  WHERE "do".id = p_token_id;
  
  IF v_token_traits IS NULL THEN
    RETURN;
  END IF;
  
  -- Get all tokens for this listing
  SELECT 
    COUNT(*),
    jsonb_agg(jsonb_build_object('id', "do".id, 'traits', ml.drop_traits))
  INTO v_total_tokens, v_all_tokens
  FROM drop_ownership "do"
  INNER JOIN marketplace_listings ml ON "do".listing_id = ml.id
  WHERE "do".listing_id = p_listing_id;
  
  IF v_total_tokens = 0 THEN
    RETURN;
  END IF;
  
  -- Calculate trait frequencies (simplified - full calculation in application)
  -- This is a placeholder - actual calculation should be done in application code
  -- for better performance and flexibility
  
  -- Return placeholder values
  rarity_score := 0.0;
  overall_rank := 1;
  trait_rarity := '{}'::jsonb;
  
  RETURN NEXT;
END;
$$;

-- ============================================
-- 6. TRIGGER TO UPDATE RARITY SCORES ON TOKEN CREATION
-- ============================================
-- Note: This is optional - can be done via background job instead

-- ============================================
-- 7. COMMENTS FOR DOCUMENTATION
-- ============================================

COMMENT ON TABLE drop_rarity_scores IS 'Pre-computed rarity scores for drop ownership tokens. Updated via background job for performance.';
COMMENT ON COLUMN drop_rarity_scores.rarity_score IS 'Calculated rarity score (higher = rarer)';
COMMENT ON COLUMN drop_rarity_scores.overall_rank IS 'Rank within collection (1 = rarest)';
COMMENT ON COLUMN drop_rarity_scores.trait_rarity IS 'JSONB object with trait-specific rarity values';

COMMENT ON MATERIALIZED VIEW drop_collection_analytics_mv IS 'Pre-computed collection analytics for fast lookup. Refresh periodically via refresh_drop_collection_analytics() function.';
COMMENT ON FUNCTION refresh_drop_collection_analytics() IS 'Refreshes the drop collection analytics materialized view. Should be called periodically (e.g., every 5-10 minutes).';
COMMENT ON FUNCTION calculate_token_rarity_score(UUID, UUID) IS 'Helper function for rarity score calculation. Note: Full calculation should be done in application code for better performance.';

-- ============================================
-- 8. INITIAL REFRESH OF MATERIALIZED VIEW
-- ============================================
-- Refresh the materialized view after creation

REFRESH MATERIALIZED VIEW drop_collection_analytics_mv;

