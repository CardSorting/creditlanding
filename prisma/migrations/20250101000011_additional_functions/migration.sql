-- Migration: Additional Database Functions
-- Date: 2025-01-15
-- Purpose: Add more database functions for common patterns and operations

-- ============================================
-- LISTING VALIDATION FUNCTIONS
-- ============================================

-- Check if listing can be created (no active listing exists for same design set)
CREATE OR REPLACE FUNCTION can_create_listing(
  p_seller_id VARCHAR(255),
  p_design_set_id UUID
)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN NOT EXISTS (
    SELECT 1 FROM marketplace_listings
    WHERE seller_id = p_seller_id
      AND design_set_id = p_design_set_id
      AND status = 'active'
      AND deleted_at IS NULL
  );
END;
$$ LANGUAGE plpgsql STABLE;

-- Check if user can purchase listing
CREATE OR REPLACE FUNCTION can_purchase_listing(
  p_listing_id UUID,
  p_buyer_id VARCHAR(255)
)
RETURNS TABLE(
  can_purchase BOOLEAN,
  reason VARCHAR(255),
  required_balance INTEGER
) AS $$
DECLARE
  v_listing RECORD;
  v_buyer_balance INTEGER;
BEGIN
  -- Get listing details
  SELECT * INTO v_listing
  FROM marketplace_listings
  WHERE id = p_listing_id
    AND deleted_at IS NULL;
  
  -- Listing not found
  IF v_listing IS NULL THEN
    RETURN QUERY SELECT FALSE::BOOLEAN, 'listing_not_found'::VARCHAR(255), 0::INTEGER;
    RETURN;
  END IF;
  
  -- Check if active
  IF v_listing.status != 'active' THEN
    RETURN QUERY SELECT FALSE::BOOLEAN, 'listing_not_active'::VARCHAR(255), 0::INTEGER;
    RETURN;
  END IF;
  
  -- Check if seller
  IF v_listing.seller_id = p_buyer_id THEN
    RETURN QUERY SELECT FALSE::BOOLEAN, 'cannot_purchase_own_listing'::VARCHAR(255), 0::INTEGER;
    RETURN;
  END IF;
  
  -- Check stock
  IF NOT listing_has_stock(p_listing_id) THEN
    RETURN QUERY SELECT FALSE::BOOLEAN, 'out_of_stock'::VARCHAR(255), 0::INTEGER;
    RETURN;
  END IF;
  
  -- Check if already purchased
  IF EXISTS (
    SELECT 1 FROM design_set_purchases
    WHERE listing_id = p_listing_id AND buyer_id = p_buyer_id
  ) THEN
    RETURN QUERY SELECT FALSE::BOOLEAN, 'already_purchased'::VARCHAR(255), 0::INTEGER;
    RETURN;
  END IF;
  
  -- Check balance
  SELECT balance INTO v_buyer_balance
  FROM credit_wallets
  WHERE user_id = p_buyer_id;
  
  IF v_buyer_balance < v_listing.price_credits THEN
    RETURN QUERY SELECT 
      FALSE::BOOLEAN,
      'insufficient_credits'::VARCHAR(255),
      (v_listing.price_credits - COALESCE(v_buyer_balance, 0))::INTEGER;
    RETURN;
  END IF;
  
  -- Check drop availability if it's a drop
  IF v_listing.is_drop = TRUE THEN
    IF NOT drop_can_be_purchased(p_listing_id) THEN
      RETURN QUERY SELECT FALSE::BOOLEAN, 'drop_not_available'::VARCHAR(255), 0::INTEGER;
      RETURN;
    END IF;
  END IF;
  
  -- Can purchase
  RETURN QUERY SELECT TRUE::BOOLEAN, NULL::VARCHAR(255), 0::INTEGER;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================
-- COLLECTION & ANALYTICS FUNCTIONS
-- ============================================

-- Get user's collection rarity breakdown
CREATE OR REPLACE FUNCTION get_user_rarity_breakdown(
  p_user_id VARCHAR(255)
)
RETURNS TABLE(
  rarity VARCHAR(20),
  count BIGINT,
  total_value INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COALESCE(ml.drop_rarity, 'unknown')::VARCHAR(20) as rarity,
    COUNT(do.id)::BIGINT as count,
    COALESCE(SUM(do.purchase_price), 0)::INTEGER as total_value
  FROM drop_ownership do
  INNER JOIN marketplace_listings ml ON ml.id = do.listing_id
  WHERE do.owner_id = p_user_id
  GROUP BY ml.drop_rarity
  ORDER BY 
    CASE ml.drop_rarity
      WHEN 'legendary' THEN 5
      WHEN 'epic' THEN 4
      WHEN 'rare' THEN 3
      WHEN 'uncommon' THEN 2
      WHEN 'common' THEN 1
      ELSE 0
    END DESC;
END;
$$ LANGUAGE plpgsql STABLE;

-- Get collection floor price (lowest listed price)
CREATE OR REPLACE FUNCTION get_collection_floor_price(
  p_collection_name VARCHAR(255)
)
RETURNS INTEGER AS $$
DECLARE
  v_floor_price INTEGER;
BEGIN
  SELECT MIN(dol.price_credits)
  INTO v_floor_price
  FROM drop_ownership_listings dol
  INNER JOIN drop_ownership do ON do.id = dol.ownership_id
  INNER JOIN marketplace_listings ml ON ml.id = do.listing_id
  WHERE ml.drop_collection_name = p_collection_name
    AND dol.status = 'active';
  
  RETURN COALESCE(v_floor_price, 0);
END;
$$ LANGUAGE plpgsql STABLE;

-- Get listing purchase count (with caching consideration)
CREATE OR REPLACE FUNCTION get_listing_purchase_count(
  p_listing_id UUID
)
RETURNS INTEGER AS $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*)::INTEGER
  INTO v_count
  FROM design_set_purchases
  WHERE listing_id = p_listing_id;
  
  RETURN COALESCE(v_count, 0);
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================
-- SEARCH & DISCOVERY FUNCTIONS
-- ============================================

-- Search listings with full-text search
CREATE OR REPLACE FUNCTION search_listings(
  p_search_query TEXT,
  p_status VARCHAR(20) DEFAULT 'active',
  p_limit INTEGER DEFAULT 20,
  p_offset INTEGER DEFAULT 0
)
RETURNS TABLE(
  id UUID,
  title VARCHAR(255),
  description TEXT,
  price_credits INTEGER,
  seller_id VARCHAR(255),
  seller_handle VARCHAR(255),
  rank REAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ml.id,
    ml.title,
    ml.description,
    ml.price_credits,
    ml.seller_id,
    ml.seller_handle,
    ts_rank_cd(
      setweight(to_tsvector('english', COALESCE(ml.title, '')), 'A') ||
      setweight(to_tsvector('english', COALESCE(ml.description, '')), 'B'),
      plainto_tsquery('english', p_search_query)
    ) as rank
  FROM marketplace_listings ml
  WHERE ml.status = p_status
    AND ml.deleted_at IS NULL
    AND (
      to_tsvector('english', COALESCE(ml.title, '') || ' ' || COALESCE(ml.description, ''))
      @@ plainto_tsquery('english', p_search_query)
    )
  ORDER BY rank DESC, ml.created_at DESC
  LIMIT p_limit
  OFFSET p_offset;
END;
$$ LANGUAGE plpgsql STABLE;

-- Get similar listings (by tags or collection)
CREATE OR REPLACE FUNCTION get_similar_listings(
  p_listing_id UUID,
  p_limit INTEGER DEFAULT 5
)
RETURNS TABLE(
  id UUID,
  title VARCHAR(255),
  price_credits INTEGER,
  similarity_score INTEGER
) AS $$
DECLARE
  v_listing_tags UUID[];
  v_collection_name VARCHAR(255);
BEGIN
  -- Get listing tags
  SELECT ARRAY_AGG(tag_id)
  INTO v_listing_tags
  FROM listing_tags
  WHERE listing_id = p_listing_id;
  
  -- Get collection name if it's a drop
  SELECT drop_collection_name
  INTO v_collection_name
  FROM marketplace_listings
  WHERE id = p_listing_id;
  
  RETURN QUERY
  SELECT DISTINCT
    ml.id,
    ml.title,
    ml.price_credits,
    (
      -- Tag similarity (higher weight)
      CASE WHEN EXISTS (
        SELECT 1 FROM listing_tags lt
        WHERE lt.listing_id = ml.id
          AND lt.tag_id = ANY(v_listing_tags)
      ) THEN 10 ELSE 0 END +
      -- Collection similarity
      CASE WHEN ml.drop_collection_name = v_collection_name THEN 5 ELSE 0 END +
      -- Same seller
      CASE WHEN ml.seller_id = (SELECT seller_id FROM marketplace_listings WHERE id = p_listing_id) THEN 2 ELSE 0 END
    )::INTEGER as similarity_score
  FROM marketplace_listings ml
  WHERE ml.id != p_listing_id
    AND ml.status = 'active'
    AND ml.deleted_at IS NULL
    AND (
      EXISTS (
        SELECT 1 FROM listing_tags lt
        WHERE lt.listing_id = ml.id
          AND lt.tag_id = ANY(v_listing_tags)
      ) OR
      ml.drop_collection_name = v_collection_name
    )
  ORDER BY similarity_score DESC, ml.created_at DESC
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================
-- UTILITY FUNCTIONS
-- ============================================

-- Get next token number for a drop listing
CREATE OR REPLACE FUNCTION get_next_token_number(
  p_listing_id UUID
)
RETURNS INTEGER AS $$
DECLARE
  v_max_token INTEGER;
BEGIN
  SELECT COALESCE(MAX(token_number), 0)
  INTO v_max_token
  FROM drop_ownership
  WHERE listing_id = p_listing_id;
  
  RETURN v_max_token + 1;
END;
$$ LANGUAGE plpgsql STABLE;

-- Check if idempotency key exists
CREATE OR REPLACE FUNCTION idempotency_key_exists(
  p_idempotency_key VARCHAR(512),
  p_buyer_id VARCHAR(255)
)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM design_set_purchases
    WHERE idempotency_key = p_idempotency_key
      AND buyer_id = p_buyer_id
  );
END;
$$ LANGUAGE plpgsql STABLE;

-- Get user's total collection value
CREATE OR REPLACE FUNCTION get_user_collection_value(
  p_user_id VARCHAR(255)
)
RETURNS INTEGER AS $$
DECLARE
  v_total_value INTEGER;
BEGIN
  SELECT COALESCE(SUM(do.purchase_price), 0)
  INTO v_total_value
  FROM drop_ownership do
  WHERE do.owner_id = p_user_id;
  
  RETURN v_total_value;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON FUNCTION can_create_listing IS 'Check if seller can create a listing for a design set (no active listing exists)';
COMMENT ON FUNCTION can_purchase_listing IS 'Comprehensive purchase validation with detailed reason';
COMMENT ON FUNCTION get_user_rarity_breakdown IS 'Get user collection rarity breakdown with counts and values';
COMMENT ON FUNCTION get_collection_floor_price IS 'Get lowest listed price for a collection';
COMMENT ON FUNCTION search_listings IS 'Full-text search listings with ranking';
COMMENT ON FUNCTION get_similar_listings IS 'Find similar listings based on tags and collection';
COMMENT ON FUNCTION get_next_token_number IS 'Get next token number for drop minting';
COMMENT ON FUNCTION idempotency_key_exists IS 'Check if idempotency key already exists';
COMMENT ON FUNCTION get_user_collection_value IS 'Get total purchase value of user collection';

