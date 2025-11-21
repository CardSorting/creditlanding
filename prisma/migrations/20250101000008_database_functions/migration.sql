-- Migration: Database Functions for Common Operations
-- Date: 2025-01-15
-- Purpose: Centralize common database operations to reduce friction and improve velocity
-- These functions encapsulate common patterns used across services

-- ============================================
-- OWNERSHIP & VALIDATION FUNCTIONS
-- ============================================

-- Check if user owns a design set
CREATE OR REPLACE FUNCTION user_owns_design_set(
  p_user_id VARCHAR(255),
  p_design_set_id UUID
)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM user_designs
    WHERE user_id = p_user_id
      AND design_set_id = p_design_set_id
      AND deleted_at IS NULL
  );
END;
$$ LANGUAGE plpgsql STABLE;

-- Check if user purchased a design set
CREATE OR REPLACE FUNCTION user_purchased_design_set(
  p_user_id VARCHAR(255),
  p_design_set_id UUID
)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM design_set_purchases
    WHERE buyer_id = p_user_id
      AND design_set_id = p_design_set_id
  );
END;
$$ LANGUAGE plpgsql STABLE;

-- Check if user owns a drop token
CREATE OR REPLACE FUNCTION user_owns_drop_token(
  p_user_id VARCHAR(255),
  p_ownership_id UUID
)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM drop_ownership
    WHERE owner_id = p_user_id
      AND id = p_ownership_id
  );
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================
-- STOCK & AVAILABILITY FUNCTIONS
-- ============================================

-- Check if listing has available stock
CREATE OR REPLACE FUNCTION listing_has_stock(
  p_listing_id UUID
)
RETURNS BOOLEAN AS $$
DECLARE
  v_stock_limit INTEGER;
  v_stock_available INTEGER;
BEGIN
  SELECT stock_limit, stock_available
  INTO v_stock_limit, v_stock_available
  FROM marketplace_listings
  WHERE id = p_listing_id;
  
  -- Unlimited stock if stock_limit is NULL
  IF v_stock_limit IS NULL THEN
    RETURN TRUE;
  END IF;
  
  -- Has stock if available > 0
  RETURN COALESCE(v_stock_available, 0) > 0;
END;
$$ LANGUAGE plpgsql STABLE;

-- Get listing stock status
CREATE OR REPLACE FUNCTION get_listing_stock_status(
  p_listing_id UUID
)
RETURNS TABLE(
  has_stock BOOLEAN,
  stock_available INTEGER,
  stock_limit INTEGER,
  is_unlimited BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    CASE 
      WHEN ml.stock_limit IS NULL THEN TRUE
      ELSE COALESCE(ml.stock_available, 0) > 0
    END as has_stock,
    ml.stock_available,
    ml.stock_limit,
    ml.stock_limit IS NULL as is_unlimited
  FROM marketplace_listings ml
  WHERE ml.id = p_listing_id;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================
-- DROP STATUS FUNCTIONS
-- ============================================

-- Calculate drop status based on current time and stock
CREATE OR REPLACE FUNCTION calculate_drop_status(
  p_drop_start_time TIMESTAMPTZ,
  p_drop_end_time TIMESTAMPTZ,
  p_stock_available INTEGER,
  p_stock_limit INTEGER
)
RETURNS VARCHAR(20) AS $$
DECLARE
  v_now TIMESTAMPTZ := NOW();
BEGIN
  -- Check if ended (stock sold out)
  IF p_stock_limit IS NOT NULL AND p_stock_available IS NOT NULL AND p_stock_available <= 0 THEN
    RETURN 'ended';
  END IF;
  
  -- Check if end time passed
  IF p_drop_end_time IS NOT NULL AND v_now > p_drop_end_time THEN
    RETURN 'ended';
  END IF;
  
  -- Check if live (started and not ended)
  IF p_drop_start_time IS NOT NULL AND v_now >= p_drop_start_time THEN
    RETURN 'live';
  END IF;
  
  -- Otherwise upcoming
  RETURN 'upcoming';
END;
$$ LANGUAGE plpgsql STABLE;

-- Check if drop can be purchased
CREATE OR REPLACE FUNCTION drop_can_be_purchased(
  p_listing_id UUID
)
RETURNS BOOLEAN AS $$
DECLARE
  v_is_drop BOOLEAN;
  v_drop_start_time TIMESTAMPTZ;
  v_drop_end_time TIMESTAMPTZ;
  v_stock_available INTEGER;
  v_stock_limit INTEGER;
  v_status VARCHAR(20);
BEGIN
  SELECT 
    is_drop,
    drop_start_time,
    drop_end_time,
    stock_available,
    stock_limit,
    drop_status
  INTO 
    v_is_drop,
    v_drop_start_time,
    v_drop_end_time,
    v_stock_available,
    v_stock_limit,
    v_status
  FROM marketplace_listings
  WHERE id = p_listing_id;
  
  -- Not a drop
  IF NOT v_is_drop THEN
    RETURN TRUE;
  END IF;
  
  -- Calculate status if not set
  IF v_status IS NULL THEN
    v_status := calculate_drop_status(
      v_drop_start_time,
      v_drop_end_time,
      v_stock_available,
      v_stock_limit
    );
  END IF;
  
  -- Can purchase if live and has stock
  RETURN v_status = 'live' AND (
    v_stock_limit IS NULL OR COALESCE(v_stock_available, 0) > 0
  );
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================
-- STATISTICS & AGGREGATION FUNCTIONS
-- ============================================

-- Get user wallet summary
CREATE OR REPLACE FUNCTION get_user_wallet_summary(
  p_user_id VARCHAR(255)
)
RETURNS TABLE(
  balance INTEGER,
  total_earned INTEGER,
  total_spent INTEGER,
  transaction_count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COALESCE(cw.balance, 0) as balance,
    COALESCE(SUM(CASE WHEN ct.amount > 0 THEN ct.amount ELSE 0 END), 0)::INTEGER as total_earned,
    COALESCE(ABS(SUM(CASE WHEN ct.amount < 0 THEN ct.amount ELSE 0 END)), 0)::INTEGER as total_spent,
    COUNT(ct.id) as transaction_count
  FROM credit_wallets cw
  LEFT JOIN credit_transactions ct ON ct.user_id = cw.user_id
  WHERE cw.user_id = p_user_id
  GROUP BY cw.balance;
END;
$$ LANGUAGE plpgsql STABLE;

-- Get listing statistics
CREATE OR REPLACE FUNCTION get_listing_stats(
  p_listing_id UUID
)
RETURNS TABLE(
  total_sales INTEGER,
  total_revenue INTEGER,
  avg_sale_price NUMERIC,
  first_sale_at TIMESTAMPTZ,
  last_sale_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(dsp.id)::INTEGER as total_sales,
    COALESCE(SUM(dsp.credits_spent), 0)::INTEGER as total_revenue,
    COALESCE(AVG(dsp.credits_spent), 0) as avg_sale_price,
    MIN(dsp.created_at) as first_sale_at,
    MAX(dsp.created_at) as last_sale_at
  FROM marketplace_listings ml
  LEFT JOIN design_set_purchases dsp ON dsp.listing_id = ml.id
  WHERE ml.id = p_listing_id
  GROUP BY ml.id;
END;
$$ LANGUAGE plpgsql STABLE;

-- Get seller statistics
CREATE OR REPLACE FUNCTION get_seller_stats(
  p_seller_id VARCHAR(255)
)
RETURNS TABLE(
  total_listings INTEGER,
  active_listings INTEGER,
  total_sales INTEGER,
  total_revenue INTEGER,
  avg_sale_price NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(DISTINCT ml.id)::INTEGER as total_listings,
    COUNT(DISTINCT CASE WHEN ml.status = 'active' AND ml.deleted_at IS NULL THEN ml.id END)::INTEGER as active_listings,
    COUNT(DISTINCT dsp.id)::INTEGER as total_sales,
    COALESCE(SUM(dsp.credits_spent), 0)::INTEGER as total_revenue,
    COALESCE(AVG(dsp.credits_spent), 0) as avg_sale_price
  FROM marketplace_listings ml
  LEFT JOIN design_set_purchases dsp ON dsp.seller_id = p_seller_id AND dsp.listing_id = ml.id
  WHERE ml.seller_id = p_seller_id
    AND ml.deleted_at IS NULL
  GROUP BY ml.seller_id;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================
-- VALIDATION FUNCTIONS
-- ============================================

-- Validate daily credit claim eligibility
CREATE OR REPLACE FUNCTION can_claim_daily_credits(
  p_user_id VARCHAR(255),
  p_cooldown_hours INTEGER DEFAULT 24,
  p_weekly_cap INTEGER DEFAULT 1200,
  p_daily_amount INTEGER DEFAULT 200
)
RETURNS TABLE(
  can_claim BOOLEAN,
  reason VARCHAR(255),
  hours_until_eligible INTEGER,
  weekly_total INTEGER
) AS $$
DECLARE
  v_recent_claim_count INTEGER;
  v_weekly_total INTEGER;
  v_last_claim_at TIMESTAMPTZ;
  v_hours_since_last INTEGER;
BEGIN
  -- Check cooldown
  SELECT COUNT(*), MAX(created_at)
  INTO v_recent_claim_count, v_last_claim_at
  FROM credit_transactions
  WHERE user_id = p_user_id
    AND type = 'credit_grant'
    AND description = 'daily_claim'
    AND created_at > (NOW() - (p_cooldown_hours || ' hours')::INTERVAL);
  
  IF v_recent_claim_count > 0 THEN
    v_hours_since_last := EXTRACT(EPOCH FROM (NOW() - v_last_claim_at)) / 3600;
    RETURN QUERY SELECT 
      FALSE::BOOLEAN,
      'cooldown'::VARCHAR(255),
      (p_cooldown_hours - v_hours_since_last)::INTEGER,
      0::INTEGER;
    RETURN;
  END IF;
  
  -- Check weekly cap
  SELECT COALESCE(SUM(amount), 0)
  INTO v_weekly_total
  FROM credit_transactions
  WHERE user_id = p_user_id
    AND type = 'credit_grant'
    AND description = 'daily_claim'
    AND created_at > (NOW() - INTERVAL '7 days');
  
  IF v_weekly_total + p_daily_amount > p_weekly_cap THEN
    RETURN QUERY SELECT 
      FALSE::BOOLEAN,
      'weekly_cap'::VARCHAR(255),
      0::INTEGER,
      v_weekly_total::INTEGER;
    RETURN;
  END IF;
  
  -- Can claim
  RETURN QUERY SELECT 
    TRUE::BOOLEAN,
    NULL::VARCHAR(255),
    0::INTEGER,
    v_weekly_total::INTEGER;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON FUNCTION user_owns_design_set IS 'Check if user owns a design set (not deleted)';
COMMENT ON FUNCTION user_purchased_design_set IS 'Check if user purchased a design set';
COMMENT ON FUNCTION user_owns_drop_token IS 'Check if user owns a specific drop token';
COMMENT ON FUNCTION listing_has_stock IS 'Check if listing has available stock';
COMMENT ON FUNCTION get_listing_stock_status IS 'Get detailed stock status for a listing';
COMMENT ON FUNCTION calculate_drop_status IS 'Calculate drop status based on time and stock';
COMMENT ON FUNCTION drop_can_be_purchased IS 'Check if a drop can be purchased (live and in stock)';
COMMENT ON FUNCTION get_user_wallet_summary IS 'Get comprehensive wallet summary for a user';
COMMENT ON FUNCTION get_listing_stats IS 'Get statistics for a listing (sales, revenue, etc.)';
COMMENT ON FUNCTION get_seller_stats IS 'Get seller performance statistics';
COMMENT ON FUNCTION can_claim_daily_credits IS 'Validate daily credit claim eligibility with detailed reasons';

