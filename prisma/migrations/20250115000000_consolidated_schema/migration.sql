-- ============================================
-- Consolidated Migration: Complete Schema
-- ============================================
-- Date: 2025-01-15
-- Purpose: Complete consolidated migration representing the final schema state
-- Includes: All tables, indexes, constraints, functions, views, and materialized views
-- ============================================

-- ============================================
-- EXTENSIONS
-- ============================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================
-- ENUMS
-- ============================================

-- Transaction types
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'transaction_type') THEN
    CREATE TYPE "transaction_type" AS ENUM ('purchase_debit', 'sale_credit', 'credit_grant', 'refund');
  END IF;
END $$;

-- Listing status
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'listing_status') THEN
    CREATE TYPE "listing_status" AS ENUM ('active', 'sold_out', 'inactive', 'removed');
  END IF;
END $$;

-- Design variant types
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'design_variant_type') THEN
    CREATE TYPE "design_variant_type" AS ENUM ('alpha', 'beta');
  END IF;
END $$;

-- Drop status enum (for future migration)
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'drop_status_enum') THEN
    CREATE TYPE "drop_status_enum" AS ENUM ('upcoming', 'live', 'ended');
  END IF;
END $$;

-- Drop rarity enum (for future migration)
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'drop_rarity_enum') THEN
    CREATE TYPE "drop_rarity_enum" AS ENUM ('common', 'uncommon', 'rare', 'epic', 'legendary');
  END IF;
END $$;

-- Transfer type enum (for future migration)
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'transfer_type_enum') THEN
    CREATE TYPE "transfer_type_enum" AS ENUM ('purchase', 'transfer', 'gift', 'sale');
  END IF;
END $$;

-- Activity type enum (for future migration)
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'activity_type_enum') THEN
    CREATE TYPE "activity_type_enum" AS ENUM ('mint', 'transfer', 'list', 'sale', 'cancel', 'offer');
  END IF;
END $$;

-- ============================================
-- TABLES - CREDITS DOMAIN
-- ============================================

CREATE TABLE IF NOT EXISTS "credit_wallets" (
    "user_id" VARCHAR(255) NOT NULL,
    "balance" INTEGER NOT NULL DEFAULT 250,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "credit_wallets_pkey" PRIMARY KEY ("user_id"),
    CONSTRAINT "chk_credit_wallets_balance_non_negative" CHECK (balance >= 0)
);

CREATE TABLE IF NOT EXISTS "credit_transactions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" VARCHAR(255) NOT NULL,
    "amount" INTEGER NOT NULL,
    "type" VARCHAR(32) NOT NULL,
    "related_listing_id" UUID,
    "counterparty_id" VARCHAR(255),
    "description" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "credit_transactions_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "chk_credit_transactions_amount_non_zero" CHECK (amount != 0),
    CONSTRAINT "credit_transactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "credit_wallets"("user_id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- ============================================
-- TABLES - MARKETPLACE DOMAIN
-- ============================================

CREATE TABLE IF NOT EXISTS "marketplace_listings" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "design_set_id" UUID NOT NULL,
    "seller_id" VARCHAR(255) NOT NULL,
    "seller_handle" VARCHAR(255),
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "price_credits" INTEGER NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'active',
    "total_sales" INTEGER NOT NULL DEFAULT 0,
    "stock_limit" INTEGER,
    "stock_available" INTEGER,
    "is_drop" BOOLEAN NOT NULL DEFAULT false,
    "drop_start_time" TIMESTAMPTZ(6),
    "drop_end_time" TIMESTAMPTZ(6),
    "drop_status" VARCHAR(20),
    "drop_teaser" TEXT,
    "drop_collection_name" VARCHAR(255),
    "drop_rarity" VARCHAR(20),
    "drop_traits" JSONB,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ(6),
    CONSTRAINT "marketplace_listings_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "chk_marketplace_listings_price_positive" CHECK (price_credits > 0),
    CONSTRAINT "chk_marketplace_listings_stock_consistent" CHECK (
      (stock_limit IS NULL AND stock_available IS NULL) OR
      (stock_limit IS NOT NULL AND stock_limit > 0 AND stock_available IS NOT NULL AND stock_available >= 0 AND stock_available <= stock_limit)
    ),
    CONSTRAINT "chk_marketplace_listings_total_sales_non_negative" CHECK (total_sales >= 0),
    CONSTRAINT "chk_drop_start_time_required" CHECK (NOT (is_drop = true AND drop_start_time IS NULL)),
    CONSTRAINT "chk_drop_time_order" CHECK (drop_end_time IS NULL OR drop_start_time IS NULL OR drop_end_time >= drop_start_time)
);

CREATE TABLE IF NOT EXISTS "design_set_purchases" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "listing_id" UUID NOT NULL,
    "design_set_id" UUID NOT NULL,
    "buyer_id" VARCHAR(255) NOT NULL,
    "seller_id" VARCHAR(255) NOT NULL,
    "credits_spent" INTEGER NOT NULL,
    "idempotency_key" VARCHAR(512),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "design_set_purchases_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "chk_design_purchases_credits_positive" CHECK (credits_spent > 0),
    CONSTRAINT "ux_design_purchases_unique" UNIQUE ("listing_id", "buyer_id"),
    CONSTRAINT "design_set_purchases_listing_id_fkey" FOREIGN KEY ("listing_id") REFERENCES "marketplace_listings"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "tags" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(50) NOT NULL,
    "display_name" VARCHAR(50) NOT NULL,
    "category" VARCHAR(50),
    "usage_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "tags_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "tags_name_key" UNIQUE ("name"),
    CONSTRAINT "chk_tags_usage_count_non_negative" CHECK (usage_count >= 0)
);

CREATE TABLE IF NOT EXISTS "listing_tags" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "listing_id" UUID NOT NULL,
    "tag_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "listing_tags_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ux_listing_tag_unique" UNIQUE ("listing_id", "tag_id"),
    CONSTRAINT "listing_tags_listing_id_fkey" FOREIGN KEY ("listing_id") REFERENCES "marketplace_listings"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "listing_tags_tag_id_fkey" FOREIGN KEY ("tag_id") REFERENCES "tags"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- ============================================
-- TABLES - USER DOMAIN
-- ============================================

CREATE TABLE IF NOT EXISTS "user_designs" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" VARCHAR(255) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "image_data_url" TEXT NOT NULL,
    "variant_type" VARCHAR(10) NOT NULL,
    "design_set_id" UUID NOT NULL,
    "base_template_url" TEXT,
    "overlay_image_url" TEXT,
    "prompt" TEXT,
    "image_file_id" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ(6),
    CONSTRAINT "user_designs_pkey" PRIMARY KEY ("id")
);

-- ============================================
-- TABLES - DROPS DOMAIN
-- ============================================

CREATE TABLE IF NOT EXISTS "drop_ownership" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "listing_id" UUID NOT NULL,
    "design_set_id" UUID NOT NULL,
    "owner_id" VARCHAR(255) NOT NULL,
    "purchase_id" UUID NOT NULL,
    "token_number" INTEGER NOT NULL,
    "acquired_at" TIMESTAMPTZ(6) NOT NULL DEFAULT NOW(),
    "purchase_price" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT NOW(),
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT NOW(),
    CONSTRAINT "drop_ownership_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ux_drop_ownership_purchase" UNIQUE ("purchase_id"),
    CONSTRAINT "ux_drop_ownership_token" UNIQUE ("listing_id", "token_number"),
    CONSTRAINT "chk_drop_ownership_token_number_positive" CHECK (token_number > 0),
    CONSTRAINT "chk_drop_ownership_purchase_price_positive" CHECK (purchase_price > 0),
    CONSTRAINT "drop_ownership_listing_id_fkey" FOREIGN KEY ("listing_id") REFERENCES "marketplace_listings"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "drop_ownership_purchase_id_fkey" FOREIGN KEY ("purchase_id") REFERENCES "design_set_purchases"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "drop_ownership_transfers" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "ownership_id" UUID NOT NULL,
    "from_owner_id" VARCHAR(255) NOT NULL,
    "to_owner_id" VARCHAR(255) NOT NULL,
    "transfer_type" VARCHAR(20) NOT NULL DEFAULT 'transfer',
    "transfer_price" INTEGER,
    "transferred_at" TIMESTAMPTZ(6) NOT NULL DEFAULT NOW(),
    "note" TEXT,
    "transaction_id" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT NOW(),
    CONSTRAINT "drop_ownership_transfers_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "chk_drop_transfers_owners_different" CHECK (from_owner_id != to_owner_id),
    CONSTRAINT "chk_drop_transfers_price_positive" CHECK (transfer_price IS NULL OR transfer_price > 0),
    CONSTRAINT "drop_ownership_transfers_ownership_id_fkey" FOREIGN KEY ("ownership_id") REFERENCES "drop_ownership"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "drop_ownership_listings" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "ownership_id" UUID NOT NULL,
    "seller_id" VARCHAR(255) NOT NULL,
    "price_credits" INTEGER NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT NOW(),
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT NOW(),
    "ended_at" TIMESTAMPTZ(6),
    "buyer_id" VARCHAR(255),
    "purchase_transaction_id" UUID,
    CONSTRAINT "drop_ownership_listings_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "chk_drop_listings_price_positive" CHECK (price_credits > 0),
    CONSTRAINT "drop_ownership_listings_ownership_id_fkey" FOREIGN KEY ("ownership_id") REFERENCES "drop_ownership"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "drop_ownership_activities" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "ownership_id" UUID NOT NULL,
    "activity_type" VARCHAR(20) NOT NULL,
    "actor_id" VARCHAR(255) NOT NULL,
    "related_user_id" VARCHAR(255),
    "price" INTEGER,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT NOW(),
    "metadata" JSONB,
    CONSTRAINT "drop_ownership_activities_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "chk_drop_activities_price_positive" CHECK (price IS NULL OR price > 0),
    CONSTRAINT "drop_ownership_activities_ownership_id_fkey" FOREIGN KEY ("ownership_id") REFERENCES "drop_ownership"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- ============================================
-- INDEXES - CREDITS DOMAIN
-- ============================================

CREATE INDEX IF NOT EXISTS "idx_credit_tx_user" ON "credit_transactions"("user_id", "created_at" DESC);
CREATE INDEX IF NOT EXISTS "idx_credit_tx_type" ON "credit_transactions"("type");
CREATE INDEX IF NOT EXISTS "idx_credit_tx_listing" ON "credit_transactions"("related_listing_id");
CREATE INDEX IF NOT EXISTS "idx_credit_tx_type_date" ON "credit_transactions"("type", "created_at" DESC);
CREATE INDEX IF NOT EXISTS "idx_credit_tx_user_type_date" ON "credit_transactions"("user_id", "type", "created_at" DESC);
CREATE INDEX IF NOT EXISTS "idx_credit_tx_counterparty" ON "credit_transactions"("user_id", "counterparty_id", "created_at" DESC);

-- ============================================
-- INDEXES - MARKETPLACE DOMAIN
-- ============================================

CREATE INDEX IF NOT EXISTS "idx_marketplace_status" ON "marketplace_listings"("status");
CREATE INDEX IF NOT EXISTS "idx_marketplace_seller" ON "marketplace_listings"("seller_id");
CREATE INDEX IF NOT EXISTS "idx_marketplace_created" ON "marketplace_listings"("created_at" DESC);
CREATE INDEX IF NOT EXISTS "idx_marketplace_design_set" ON "marketplace_listings"("design_set_id");
CREATE INDEX IF NOT EXISTS "idx_marketplace_status_date" ON "marketplace_listings"("status", "created_at" DESC);
CREATE INDEX IF NOT EXISTS "idx_marketplace_popular" ON "marketplace_listings"("status", "total_sales" DESC);
CREATE INDEX IF NOT EXISTS "idx_marketplace_title_search" ON "marketplace_listings" USING HASH ("title");
CREATE INDEX IF NOT EXISTS "idx_marketplace_seller_status" ON "marketplace_listings"("seller_id", "status", "created_at" DESC);
CREATE INDEX IF NOT EXISTS "idx_marketplace_active_non_deleted" ON "marketplace_listings"("status", "deleted_at", "created_at" DESC) WHERE status = 'active' AND deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS "idx_marketplace_price_range" ON "marketplace_listings"("status", "price_credits", "created_at" DESC) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS "idx_marketplace_seller_drops" ON "marketplace_listings"("seller_id", "is_drop", "drop_status", "drop_start_time" DESC) WHERE is_drop = true;
CREATE INDEX IF NOT EXISTS "idx_marketplace_drops_purchasable" ON "marketplace_listings"("is_drop", "drop_status", "stock_available", "drop_start_time" ASC) WHERE is_drop = true AND drop_status = 'live' AND stock_available > 0;
CREATE INDEX IF NOT EXISTS "idx_marketplace_upcoming_drops" ON "marketplace_listings"("is_drop", "drop_status", "drop_start_time" ASC) WHERE is_drop = true AND drop_status = 'upcoming';
CREATE INDEX IF NOT EXISTS "idx_marketplace_live_drops" ON "marketplace_listings"("is_drop", "drop_status", "drop_start_time" ASC) WHERE is_drop = true AND drop_status = 'live';
CREATE INDEX IF NOT EXISTS "idx_marketplace_drop_status" ON "marketplace_listings"("drop_status") WHERE is_drop = true;
CREATE INDEX IF NOT EXISTS "idx_marketplace_drop_collection" ON "marketplace_listings"("drop_collection_name") WHERE drop_collection_name IS NOT NULL;
CREATE INDEX IF NOT EXISTS "idx_marketplace_drop_rarity" ON "marketplace_listings"("drop_rarity") WHERE drop_rarity IS NOT NULL;
CREATE INDEX IF NOT EXISTS "idx_marketplace_drop_collection_status" ON "marketplace_listings"("drop_collection_name", "drop_status") WHERE drop_collection_name IS NOT NULL;
CREATE INDEX IF NOT EXISTS "idx_marketplace_drop_rarity_status" ON "marketplace_listings"("drop_rarity", "drop_status") WHERE drop_rarity IS NOT NULL;
CREATE INDEX IF NOT EXISTS "idx_marketplace_title_fts" ON "marketplace_listings" USING GIN (to_tsvector('english', title));
CREATE INDEX IF NOT EXISTS "idx_marketplace_description_fts" ON "marketplace_listings" USING GIN (to_tsvector('english', COALESCE(description, '')));
CREATE INDEX IF NOT EXISTS "idx_marketplace_title_desc_fts" ON "marketplace_listings" USING GIN (to_tsvector('english', COALESCE(title, '') || ' ' || COALESCE(description, '')));

-- Partial unique index: Only one active listing per design set per seller
CREATE UNIQUE INDEX IF NOT EXISTS "ux_active_listing_once" ON "marketplace_listings"("design_set_id", "seller_id") WHERE status = 'active' AND deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS "idx_design_purchases_buyer" ON "design_set_purchases"("buyer_id", "created_at" DESC);
CREATE INDEX IF NOT EXISTS "idx_design_purchases_seller" ON "design_set_purchases"("seller_id", "created_at" DESC);
CREATE INDEX IF NOT EXISTS "idx_design_purchases_ownership" ON "design_set_purchases"("buyer_id", "design_set_id");
CREATE INDEX IF NOT EXISTS "idx_design_purchases_idempotency" ON "design_set_purchases"("idempotency_key");
CREATE INDEX IF NOT EXISTS "idx_design_purchases_buyer_listing" ON "design_set_purchases"("buyer_id", "listing_id");
CREATE INDEX IF NOT EXISTS "idx_design_purchases_seller_listing" ON "design_set_purchases"("seller_id", "listing_id");
CREATE UNIQUE INDEX IF NOT EXISTS "ux_purchases_idempotency" ON "design_set_purchases"("idempotency_key") WHERE idempotency_key IS NOT NULL;

CREATE INDEX IF NOT EXISTS "idx_tag_name" ON "tags"("name");
CREATE INDEX IF NOT EXISTS "idx_tag_category" ON "tags"("category");
CREATE INDEX IF NOT EXISTS "idx_tag_popular" ON "tags"("usage_count" DESC);
CREATE INDEX IF NOT EXISTS "idx_listing_tag_listing" ON "listing_tags"("listing_id");
CREATE INDEX IF NOT EXISTS "idx_listing_tag_tag" ON "listing_tags"("tag_id");
CREATE INDEX IF NOT EXISTS "idx_listing_tag_composite" ON "listing_tags"("tag_id", "listing_id");

-- ============================================
-- INDEXES - USER DOMAIN
-- ============================================

CREATE INDEX IF NOT EXISTS "idx_user_designs_user_id" ON "user_designs"("user_id");
CREATE INDEX IF NOT EXISTS "idx_user_designs_created_at" ON "user_designs"("created_at" DESC);
CREATE INDEX IF NOT EXISTS "idx_user_designs_variant_type" ON "user_designs"("variant_type");
CREATE INDEX IF NOT EXISTS "idx_user_designs_set_id" ON "user_designs"("design_set_id");
CREATE INDEX IF NOT EXISTS "idx_user_designs_user_set" ON "user_designs"("user_id", "design_set_id");
CREATE INDEX IF NOT EXISTS "idx_user_designs_gallery" ON "user_designs"("user_id", "created_at" DESC, "variant_type");
CREATE INDEX IF NOT EXISTS "idx_user_designs_active" ON "user_designs"("user_id", "deleted_at");
CREATE INDEX IF NOT EXISTS "idx_user_designs_active_set" ON "user_designs"("user_id", "design_set_id", "deleted_at") WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS "idx_user_designs_set_variant" ON "user_designs"("design_set_id", "variant_type");

-- ============================================
-- INDEXES - DROPS DOMAIN
-- ============================================

CREATE INDEX IF NOT EXISTS "idx_drop_ownership_owner" ON "drop_ownership"("owner_id", "acquired_at" DESC);
CREATE INDEX IF NOT EXISTS "idx_drop_ownership_listing" ON "drop_ownership"("listing_id", "token_number" ASC);
CREATE INDEX IF NOT EXISTS "idx_drop_ownership_design_set" ON "drop_ownership"("design_set_id");
CREATE INDEX IF NOT EXISTS "idx_drop_ownership_owner_set" ON "drop_ownership"("owner_id", "design_set_id");
CREATE INDEX IF NOT EXISTS "idx_drop_ownership_owner_listing" ON "drop_ownership"("owner_id", "listing_id");
CREATE INDEX IF NOT EXISTS "idx_drop_ownership_owner_listing_date" ON "drop_ownership"("owner_id", "listing_id", "acquired_at" DESC);
CREATE INDEX IF NOT EXISTS "idx_drop_ownership_listing_token" ON "drop_ownership"("listing_id", "token_number");

CREATE INDEX IF NOT EXISTS "idx_drop_transfer_ownership" ON "drop_ownership_transfers"("ownership_id", "transferred_at" DESC);
CREATE INDEX IF NOT EXISTS "idx_drop_transfer_from" ON "drop_ownership_transfers"("from_owner_id", "transferred_at" DESC);
CREATE INDEX IF NOT EXISTS "idx_drop_transfer_to" ON "drop_ownership_transfers"("to_owner_id", "transferred_at" DESC);
CREATE INDEX IF NOT EXISTS "idx_drop_transfer_type" ON "drop_ownership_transfers"("transfer_type");
CREATE INDEX IF NOT EXISTS "idx_drop_transfer_bidirectional" ON "drop_ownership_transfers"("from_owner_id", "to_owner_id", "transferred_at" DESC);
CREATE INDEX IF NOT EXISTS "idx_drop_transfer_ownership_type" ON "drop_ownership_transfers"("ownership_id", "transfer_type", "transferred_at" DESC);

CREATE INDEX IF NOT EXISTS "idx_drop_listing_status" ON "drop_ownership_listings"("status");
CREATE INDEX IF NOT EXISTS "idx_drop_listing_seller" ON "drop_ownership_listings"("seller_id", "created_at" DESC);
CREATE INDEX IF NOT EXISTS "idx_drop_listing_price" ON "drop_ownership_listings"("price_credits");
CREATE INDEX IF NOT EXISTS "idx_drop_listing_ownership" ON "drop_ownership_listings"("ownership_id");
CREATE INDEX IF NOT EXISTS "idx_drop_listing_seller_status" ON "drop_ownership_listings"("seller_id", "status", "created_at" DESC);
CREATE INDEX IF NOT EXISTS "idx_drop_listing_active_price" ON "drop_ownership_listings"("status", "price_credits") WHERE status = 'active';
-- Partial unique index: Only one active listing per token
CREATE UNIQUE INDEX IF NOT EXISTS "ux_drop_listing_active" ON "drop_ownership_listings"("ownership_id", "status") WHERE status = 'active';

CREATE INDEX IF NOT EXISTS "idx_drop_activity_ownership" ON "drop_ownership_activities"("ownership_id", "created_at" DESC);
CREATE INDEX IF NOT EXISTS "idx_drop_activity_actor" ON "drop_ownership_activities"("actor_id", "created_at" DESC);
CREATE INDEX IF NOT EXISTS "idx_drop_activity_type" ON "drop_ownership_activities"("activity_type");
CREATE INDEX IF NOT EXISTS "idx_drop_activity_recent" ON "drop_ownership_activities"("created_at" DESC);
CREATE INDEX IF NOT EXISTS "idx_drop_activity_ownership_type" ON "drop_ownership_activities"("ownership_id", "activity_type", "created_at" DESC);
CREATE INDEX IF NOT EXISTS "idx_drop_activity_actor_type" ON "drop_ownership_activities"("actor_id", "activity_type", "created_at" DESC);

-- ============================================
-- DATABASE FUNCTIONS
-- ============================================

-- Ownership & Validation Functions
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
  SELECT * INTO v_listing
  FROM marketplace_listings
  WHERE id = p_listing_id AND deleted_at IS NULL;
  
  IF v_listing IS NULL THEN
    RETURN QUERY SELECT FALSE::BOOLEAN, 'listing_not_found'::VARCHAR(255), 0::INTEGER;
    RETURN;
  END IF;
  
  IF v_listing.status != 'active' THEN
    RETURN QUERY SELECT FALSE::BOOLEAN, 'listing_not_active'::VARCHAR(255), 0::INTEGER;
    RETURN;
  END IF;
  
  IF v_listing.seller_id = p_buyer_id THEN
    RETURN QUERY SELECT FALSE::BOOLEAN, 'cannot_purchase_own_listing'::VARCHAR(255), 0::INTEGER;
    RETURN;
  END IF;
  
  IF NOT listing_has_stock(p_listing_id) THEN
    RETURN QUERY SELECT FALSE::BOOLEAN, 'out_of_stock'::VARCHAR(255), 0::INTEGER;
    RETURN;
  END IF;
  
  IF EXISTS (SELECT 1 FROM design_set_purchases WHERE listing_id = p_listing_id AND buyer_id = p_buyer_id) THEN
    RETURN QUERY SELECT FALSE::BOOLEAN, 'already_purchased'::VARCHAR(255), 0::INTEGER;
    RETURN;
  END IF;
  
  SELECT balance INTO v_buyer_balance FROM credit_wallets WHERE user_id = p_buyer_id;
  
  IF v_buyer_balance < v_listing.price_credits THEN
    RETURN QUERY SELECT 
      FALSE::BOOLEAN,
      'insufficient_credits'::VARCHAR(255),
      (v_listing.price_credits - COALESCE(v_buyer_balance, 0))::INTEGER;
    RETURN;
  END IF;
  
  IF v_listing.is_drop = TRUE AND NOT drop_can_be_purchased(p_listing_id) THEN
    RETURN QUERY SELECT FALSE::BOOLEAN, 'drop_not_available'::VARCHAR(255), 0::INTEGER;
    RETURN;
  END IF;
  
  RETURN QUERY SELECT TRUE::BOOLEAN, NULL::VARCHAR(255), 0::INTEGER;
END;
$$ LANGUAGE plpgsql STABLE;

-- Stock & Availability Functions
CREATE OR REPLACE FUNCTION listing_has_stock(
  p_listing_id UUID
)
RETURNS BOOLEAN AS $$
DECLARE
  v_stock_limit INTEGER;
  v_stock_available INTEGER;
BEGIN
  SELECT stock_limit, stock_available INTO v_stock_limit, v_stock_available
  FROM marketplace_listings WHERE id = p_listing_id;
  
  IF v_stock_limit IS NULL THEN RETURN TRUE; END IF;
  RETURN COALESCE(v_stock_available, 0) > 0;
END;
$$ LANGUAGE plpgsql STABLE;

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
    CASE WHEN ml.stock_limit IS NULL THEN TRUE ELSE COALESCE(ml.stock_available, 0) > 0 END as has_stock,
    ml.stock_available,
    ml.stock_limit,
    ml.stock_limit IS NULL as is_unlimited
  FROM marketplace_listings ml
  WHERE ml.id = p_listing_id;
END;
$$ LANGUAGE plpgsql STABLE;

-- Drop Status Functions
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
  IF p_stock_limit IS NOT NULL AND p_stock_available IS NOT NULL AND p_stock_available <= 0 THEN
    RETURN 'ended';
  END IF;
  IF p_drop_end_time IS NOT NULL AND v_now > p_drop_end_time THEN
    RETURN 'ended';
  END IF;
  IF p_drop_start_time IS NOT NULL AND v_now >= p_drop_start_time THEN
    RETURN 'live';
  END IF;
  RETURN 'upcoming';
END;
$$ LANGUAGE plpgsql STABLE;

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
  SELECT is_drop, drop_start_time, drop_end_time, stock_available, stock_limit, drop_status
  INTO v_is_drop, v_drop_start_time, v_drop_end_time, v_stock_available, v_stock_limit, v_status
  FROM marketplace_listings WHERE id = p_listing_id;
  
  IF NOT v_is_drop THEN RETURN TRUE; END IF;
  
  IF v_status IS NULL THEN
    v_status := calculate_drop_status(v_drop_start_time, v_drop_end_time, v_stock_available, v_stock_limit);
  END IF;
  
  RETURN v_status = 'live' AND (v_stock_limit IS NULL OR COALESCE(v_stock_available, 0) > 0);
END;
$$ LANGUAGE plpgsql STABLE;

-- Statistics & Analytics Functions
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
  WHERE ml.seller_id = p_seller_id AND ml.deleted_at IS NULL
  GROUP BY ml.seller_id;
END;
$$ LANGUAGE plpgsql STABLE;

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
    COUNT("do".id)::BIGINT as count,
    COALESCE(SUM("do".purchase_price), 0)::INTEGER as total_value
  FROM drop_ownership "do"
  INNER JOIN marketplace_listings ml ON ml.id = "do".listing_id
  WHERE "do".owner_id = p_user_id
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

CREATE OR REPLACE FUNCTION get_collection_floor_price(
  p_collection_name VARCHAR(255)
)
RETURNS INTEGER AS $$
DECLARE
  v_floor_price INTEGER;
BEGIN
  SELECT MIN(dol.price_credits) INTO v_floor_price
  FROM drop_ownership_listings dol
  INNER JOIN drop_ownership "do" ON "do".id = dol.ownership_id
  INNER JOIN marketplace_listings ml ON ml.id = "do".listing_id
  WHERE ml.drop_collection_name = p_collection_name AND dol.status = 'active';
  RETURN COALESCE(v_floor_price, 0);
END;
$$ LANGUAGE plpgsql STABLE;

CREATE OR REPLACE FUNCTION get_listing_purchase_count(
  p_listing_id UUID
)
RETURNS INTEGER AS $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*)::INTEGER INTO v_count FROM design_set_purchases WHERE listing_id = p_listing_id;
  RETURN COALESCE(v_count, 0);
END;
$$ LANGUAGE plpgsql STABLE;

CREATE OR REPLACE FUNCTION get_user_collection_value(
  p_user_id VARCHAR(255)
)
RETURNS INTEGER AS $$
DECLARE
  v_total_value INTEGER;
BEGIN
  SELECT COALESCE(SUM("do".purchase_price), 0) INTO v_total_value
  FROM drop_ownership "do" WHERE "do".owner_id = p_user_id;
  RETURN v_total_value;
END;
$$ LANGUAGE plpgsql STABLE;

-- Search & Discovery Functions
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
  WHERE ml.status = p_status AND ml.deleted_at IS NULL
    AND (to_tsvector('english', COALESCE(ml.title, '') || ' ' || COALESCE(ml.description, ''))
      @@ plainto_tsquery('english', p_search_query))
  ORDER BY rank DESC, ml.created_at DESC
  LIMIT p_limit OFFSET p_offset;
END;
$$ LANGUAGE plpgsql STABLE;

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
  SELECT ARRAY_AGG(tag_id) INTO v_listing_tags FROM listing_tags WHERE listing_id = p_listing_id;
  SELECT drop_collection_name INTO v_collection_name FROM marketplace_listings WHERE id = p_listing_id;
  
  RETURN QUERY
  SELECT DISTINCT
    ml.id,
    ml.title,
    ml.price_credits,
    (
      CASE WHEN EXISTS (SELECT 1 FROM listing_tags lt WHERE lt.listing_id = ml.id AND lt.tag_id = ANY(v_listing_tags)) THEN 10 ELSE 0 END +
      CASE WHEN ml.drop_collection_name = v_collection_name THEN 5 ELSE 0 END +
      CASE WHEN ml.seller_id = (SELECT seller_id FROM marketplace_listings WHERE id = p_listing_id) THEN 2 ELSE 0 END
    )::INTEGER as similarity_score
  FROM marketplace_listings ml
  WHERE ml.id != p_listing_id AND ml.status = 'active' AND ml.deleted_at IS NULL
    AND (EXISTS (SELECT 1 FROM listing_tags lt WHERE lt.listing_id = ml.id AND lt.tag_id = ANY(v_listing_tags))
      OR ml.drop_collection_name = v_collection_name)
  ORDER BY similarity_score DESC, ml.created_at DESC
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql STABLE;

-- Validation Functions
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
  SELECT COUNT(*), MAX(created_at) INTO v_recent_claim_count, v_last_claim_at
  FROM credit_transactions
  WHERE user_id = p_user_id AND type = 'credit_grant' AND description = 'daily_claim'
    AND created_at > (NOW() - (p_cooldown_hours || ' hours')::INTERVAL);
  
  IF v_recent_claim_count > 0 THEN
    v_hours_since_last := EXTRACT(EPOCH FROM (NOW() - v_last_claim_at)) / 3600;
    RETURN QUERY SELECT FALSE::BOOLEAN, 'cooldown'::VARCHAR(255), (p_cooldown_hours - v_hours_since_last)::INTEGER, 0::INTEGER;
    RETURN;
  END IF;
  
  SELECT COALESCE(SUM(amount), 0) INTO v_weekly_total
  FROM credit_transactions
  WHERE user_id = p_user_id AND type = 'credit_grant' AND description = 'daily_claim'
    AND created_at > (NOW() - INTERVAL '7 days');
  
  IF v_weekly_total + p_daily_amount > p_weekly_cap THEN
    RETURN QUERY SELECT FALSE::BOOLEAN, 'weekly_cap'::VARCHAR(255), 0::INTEGER, v_weekly_total::INTEGER;
    RETURN;
  END IF;
  
  RETURN QUERY SELECT TRUE::BOOLEAN, NULL::VARCHAR(255), 0::INTEGER, v_weekly_total::INTEGER;
END;
$$ LANGUAGE plpgsql STABLE;

-- Utility Functions
CREATE OR REPLACE FUNCTION get_next_token_number(
  p_listing_id UUID
)
RETURNS INTEGER AS $$
DECLARE
  v_max_token INTEGER;
BEGIN
  SELECT COALESCE(MAX(token_number), 0) INTO v_max_token FROM drop_ownership WHERE listing_id = p_listing_id;
  RETURN v_max_token + 1;
END;
$$ LANGUAGE plpgsql STABLE;

CREATE OR REPLACE FUNCTION idempotency_key_exists(
  p_idempotency_key VARCHAR(512),
  p_buyer_id VARCHAR(255)
)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (SELECT 1 FROM design_set_purchases WHERE idempotency_key = p_idempotency_key AND buyer_id = p_buyer_id);
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================
-- MATERIALIZED VIEWS
-- ============================================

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

CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_seller_performance_seller_id ON mv_seller_performance(seller_id);
CREATE INDEX IF NOT EXISTS idx_mv_seller_performance_revenue ON mv_seller_performance(total_revenue DESC);
CREATE INDEX IF NOT EXISTS idx_mv_seller_performance_sales ON mv_seller_performance(total_sales DESC);

CREATE MATERIALIZED VIEW IF NOT EXISTS mv_drop_performance AS
SELECT 
  ml.id as listing_id,
  ml.design_set_id,
  ml.drop_collection_name,
  ml.drop_rarity,
  ml.stock_limit,
  COUNT(DISTINCT "do".id) as tokens_minted,
  COUNT(DISTINCT CASE WHEN "do".owner_id != ml.seller_id THEN "do".id END) as tokens_sold,
  COALESCE(SUM("do".purchase_price), 0) as total_revenue,
  COALESCE(AVG("do".purchase_price), 0) as avg_mint_price,
  MIN("do".acquired_at) as first_mint_at,
  MAX("do".acquired_at) as last_mint_at,
  CASE 
    WHEN ml.stock_limit IS NOT NULL THEN 
      ROUND((COUNT(DISTINCT "do".id)::numeric / ml.stock_limit::numeric) * 100, 2)
    ELSE NULL
  END as mint_percentage
FROM marketplace_listings ml
LEFT JOIN drop_ownership "do" ON "do".listing_id = ml.id
WHERE ml.is_drop = true AND ml.deleted_at IS NULL
GROUP BY ml.id, ml.design_set_id, ml.drop_collection_name, ml.drop_rarity, ml.stock_limit;

CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_drop_performance_listing_id ON mv_drop_performance(listing_id);
CREATE INDEX IF NOT EXISTS idx_mv_drop_performance_collection ON mv_drop_performance(drop_collection_name) WHERE drop_collection_name IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_mv_drop_performance_rarity ON mv_drop_performance(drop_rarity) WHERE drop_rarity IS NOT NULL;

CREATE MATERIALIZED VIEW IF NOT EXISTS mv_user_collections AS
SELECT 
  "do".owner_id,
  COUNT(DISTINCT "do".id) as total_tokens,
  COUNT(DISTINCT "do".listing_id) as unique_drops,
  COUNT(DISTINCT ml.drop_collection_name) as unique_collections,
  COALESCE(SUM("do".purchase_price), 0) as total_collection_value,
  COALESCE(AVG("do".purchase_price), 0) as avg_token_value,
  COUNT(DISTINCT CASE WHEN ml.drop_rarity = 'legendary' THEN "do".id END) as legendary_count,
  COUNT(DISTINCT CASE WHEN ml.drop_rarity = 'epic' THEN "do".id END) as epic_count,
  COUNT(DISTINCT CASE WHEN ml.drop_rarity = 'rare' THEN "do".id END) as rare_count,
  COUNT(DISTINCT CASE WHEN ml.drop_rarity = 'uncommon' THEN "do".id END) as uncommon_count,
  COUNT(DISTINCT CASE WHEN ml.drop_rarity = 'common' THEN "do".id END) as common_count,
  MIN("do".acquired_at) as first_acquisition_at,
  MAX("do".acquired_at) as last_acquisition_at
FROM drop_ownership "do"
INNER JOIN marketplace_listings ml ON ml.id = "do".listing_id
GROUP BY "do".owner_id;

CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_user_collections_owner_id ON mv_user_collections(owner_id);
CREATE INDEX IF NOT EXISTS idx_mv_user_collections_value ON mv_user_collections(total_collection_value DESC);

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

CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_marketplace_daily_activity_date ON mv_marketplace_daily_activity(activity_date DESC);

-- Additional indexes on materialized views
CREATE INDEX IF NOT EXISTS idx_mv_seller_performance_active_listings ON mv_seller_performance(active_listings DESC) WHERE active_listings > 0;
CREATE INDEX IF NOT EXISTS idx_mv_seller_performance_last_sale ON mv_seller_performance(last_sale_at DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS idx_mv_drop_performance_tokens_minted ON mv_drop_performance(tokens_minted DESC);
CREATE INDEX IF NOT EXISTS idx_mv_drop_performance_total_revenue ON mv_drop_performance(total_revenue DESC);
CREATE INDEX IF NOT EXISTS idx_mv_drop_performance_mint_percentage ON mv_drop_performance(mint_percentage DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS idx_mv_drop_performance_first_mint ON mv_drop_performance(first_mint_at ASC NULLS LAST);
CREATE INDEX IF NOT EXISTS idx_mv_user_collections_total_tokens ON mv_user_collections(total_tokens DESC);
CREATE INDEX IF NOT EXISTS idx_mv_user_collections_unique_collections ON mv_user_collections(unique_collections DESC);
CREATE INDEX IF NOT EXISTS idx_mv_marketplace_daily_activity_total_volume ON mv_marketplace_daily_activity(total_volume DESC);
CREATE INDEX IF NOT EXISTS idx_mv_marketplace_daily_activity_total_purchases ON mv_marketplace_daily_activity(total_purchases DESC);

-- Covering indexes for views
CREATE INDEX IF NOT EXISTS idx_v_active_listings_seller_status ON marketplace_listings(seller_id, status, deleted_at, created_at DESC) WHERE status = 'active' AND deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_v_user_collections_owner_acquired ON drop_ownership(owner_id, acquired_at DESC, listing_id);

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
-- HELPER VIEWS
-- ============================================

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
WHERE ml.status = 'active' AND ml.deleted_at IS NULL
GROUP BY ml.id;

CREATE OR REPLACE VIEW v_user_collections AS
SELECT 
  "do".id as ownership_id,
  "do".owner_id,
  "do".token_number,
  "do".acquired_at,
  "do".purchase_price,
  ml.id as listing_id,
  ml.design_set_id,
  ml.title as listing_title,
  ml.drop_collection_name,
  ml.drop_rarity,
  ml.drop_traits,
  ml.seller_id,
  ml.seller_handle
FROM drop_ownership "do"
INNER JOIN marketplace_listings ml ON ml.id = "do".listing_id
WHERE ml.deleted_at IS NULL;

CREATE OR REPLACE VIEW v_seller_listings AS
SELECT 
  ml.id,
  ml.design_set_id,
  ml.seller_id,
  ml.seller_handle,
  ml.title,
  ml.description,
  ml.price_credits,
  ml.status,
  ml.stock_limit,
  ml.stock_available,
  ml.is_drop,
  ml.drop_start_time,
  ml.drop_end_time,
  ml.drop_status,
  ml.drop_teaser,
  ml.drop_collection_name,
  ml.drop_rarity,
  ml.drop_traits,
  ml.created_at,
  ml.updated_at,
  ml.deleted_at,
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

CREATE OR REPLACE VIEW v_drop_collections AS
SELECT 
  ml.drop_collection_name,
  COUNT(DISTINCT ml.id) as total_drops,
  COUNT(DISTINCT CASE WHEN ml.drop_status = 'live' THEN ml.id END) as live_drops,
  COUNT(DISTINCT CASE WHEN ml.drop_status = 'upcoming' THEN ml.id END) as upcoming_drops,
  COUNT(DISTINCT CASE WHEN ml.drop_status = 'ended' THEN ml.id END) as ended_drops,
  COUNT(DISTINCT "do".id) as total_tokens_minted,
  COALESCE(SUM("do".purchase_price), 0) as total_collection_revenue,
  COALESCE(AVG("do".purchase_price), 0) as avg_mint_price,
  MIN(ml.drop_start_time) as first_drop_at,
  MAX(ml.drop_start_time) as last_drop_at
FROM marketplace_listings ml
LEFT JOIN drop_ownership "do" ON "do".listing_id = ml.id
WHERE ml.is_drop = TRUE AND ml.drop_collection_name IS NOT NULL AND ml.deleted_at IS NULL
GROUP BY ml.drop_collection_name;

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
WHERE ml.status = 'active' AND ml.deleted_at IS NULL
GROUP BY ml.id;

-- ============================================
-- MONITORING VIEWS
-- ============================================

-- Create view only if pg_stat_statements extension exists
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_stat_statements') THEN
    EXECUTE '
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
    WHERE mean_exec_time > 100
    ORDER BY mean_exec_time DESC
    LIMIT 50;
    ';
  ELSE
    -- Create empty view if extension doesn't exist
    EXECUTE '
    CREATE OR REPLACE VIEW v_slow_queries AS
    SELECT 
      NULL::text as query,
      NULL::bigint as calls,
      NULL::double precision as total_exec_time,
      NULL::double precision as mean_exec_time,
      NULL::double precision as max_exec_time,
      NULL::double precision as min_exec_time,
      NULL::double precision as stddev_exec_time,
      NULL::numeric as cache_hit_ratio
    WHERE false;
    ';
  END IF;
END $$;

CREATE OR REPLACE VIEW v_index_usage_stats AS
SELECT 
  schemaname,
  relname as tablename,
  indexrelname as indexname,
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

CREATE OR REPLACE VIEW v_table_statistics AS
SELECT 
  schemaname,
  relname as tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||relname)) as total_size,
  pg_size_pretty(pg_relation_size(schemaname||'.'||relname)) as table_size,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||relname) - pg_relation_size(schemaname||'.'||relname)) as indexes_size,
  n_live_tup as row_count,
  n_dead_tup as dead_rows,
  last_vacuum,
  last_autovacuum,
  last_analyze,
  last_autoanalyze
FROM pg_stat_user_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||relname) DESC;

CREATE OR REPLACE VIEW v_function_performance AS
SELECT 
  schemaname,
  funcname,
  calls,
  total_time,
  CASE 
    WHEN calls = 0 THEN 0
    ELSE ROUND((total_time / calls)::numeric, 2)
  END as mean_time,
  self_time,
  CASE 
    WHEN calls = 0 THEN 0
    ELSE ROUND((total_time / calls)::numeric, 2)
  END as avg_time_per_call
FROM pg_stat_user_functions
WHERE schemaname = 'public'
ORDER BY total_time DESC;

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON TABLE "credit_wallets" IS 'User credit wallet for marketplace transactions. Each user has exactly one wallet.';
COMMENT ON TABLE "credit_transactions" IS 'Immutable ledger of all credit movements. Supports double-entry bookkeeping pattern.';
COMMENT ON TABLE "marketplace_listings" IS 'Marketplace listings for design sets. Supports both regular listings and drops (NFT-style limited releases).';
COMMENT ON TABLE "drop_ownership" IS 'NFT-style drop ownership tracking. Each purchase creates a unique ownership token.';
COMMENT ON TABLE "drop_ownership_transfers" IS 'Ownership transfer history for provenance tracking.';
COMMENT ON TABLE "drop_ownership_listings" IS 'Secondary market listings for owned tokens.';
COMMENT ON TABLE "drop_ownership_activities" IS 'Activity log for ownership tokens.';

