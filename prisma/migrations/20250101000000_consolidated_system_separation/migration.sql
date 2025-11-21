-- ============================================
-- Consolidated Migration: System Separation Strategy
-- ============================================
-- Date: 2025-01-XX
-- Purpose: Consolidate all migrations for marketplace/drops system separation
-- Includes: Initial schema + drop scheduling + NFT metadata
-- ============================================

-- ============================================
-- PART 1: Core Tables (if not exists)
-- ============================================

-- CreateEnum: Transaction types
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'transaction_type') THEN
    CREATE TYPE "transaction_type" AS ENUM ('purchase_debit', 'sale_credit', 'credit_grant', 'refund');
  END IF;
END $$;

-- CreateEnum: Listing status
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'listing_status') THEN
    CREATE TYPE "listing_status" AS ENUM ('active', 'sold_out', 'inactive', 'removed');
  END IF;
END $$;

-- CreateEnum: Design variant types
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'design_variant_type') THEN
    CREATE TYPE "design_variant_type" AS ENUM ('alpha', 'beta');
  END IF;
END $$;

-- CreateTable: Credit Wallets
CREATE TABLE IF NOT EXISTS "credit_wallets" (
    "user_id" VARCHAR(255) NOT NULL,
    "balance" INTEGER NOT NULL DEFAULT 250,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "credit_wallets_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable: Credit Transactions
CREATE TABLE IF NOT EXISTS "credit_transactions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" VARCHAR(255) NOT NULL,
    "amount" INTEGER NOT NULL,
    "type" VARCHAR(32) NOT NULL,
    "related_listing_id" UUID,
    "counterparty_id" VARCHAR(255),
    "description" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "credit_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable: Marketplace Listings (with drop fields)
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
    -- Drop fields (NFT-style system)
    "is_drop" BOOLEAN NOT NULL DEFAULT false,
    "drop_start_time" TIMESTAMPTZ(6),
    "drop_end_time" TIMESTAMPTZ(6),
    "drop_status" VARCHAR(20),
    "drop_teaser" TEXT,
    -- NFT-style metadata (drops only)
    "drop_collection_name" VARCHAR(255),
    "drop_rarity" VARCHAR(20),
    "drop_traits" JSONB,
    -- Timestamps
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ(6),
    CONSTRAINT "marketplace_listings_pkey" PRIMARY KEY ("id")
);

-- CreateTable: Design Set Purchases
CREATE TABLE IF NOT EXISTS "design_set_purchases" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "listing_id" UUID NOT NULL,
    "design_set_id" UUID NOT NULL,
    "buyer_id" VARCHAR(255) NOT NULL,
    "seller_id" VARCHAR(255) NOT NULL,
    "credits_spent" INTEGER NOT NULL,
    "idempotency_key" VARCHAR(512),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "design_set_purchases_pkey" PRIMARY KEY ("id")
);

-- CreateTable: User Designs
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

-- CreateTable: Tags
CREATE TABLE IF NOT EXISTS "tags" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(50) NOT NULL,
    "display_name" VARCHAR(50) NOT NULL,
    "category" VARCHAR(50),
    "usage_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "tags_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "tags_name_key" UNIQUE ("name")
);

-- CreateTable: Listing Tags
CREATE TABLE IF NOT EXISTS "listing_tags" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "listing_id" UUID NOT NULL,
    "tag_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "listing_tags_pkey" PRIMARY KEY ("id")
);

-- ============================================
-- PART 2: Add Missing Columns (if not exists)
-- ============================================

-- Add drop fields to marketplace_listings if they don't exist
DO $$ 
BEGIN
  -- Stock fields
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'marketplace_listings' AND column_name = 'stock_limit') THEN
    ALTER TABLE marketplace_listings ADD COLUMN stock_limit INTEGER;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'marketplace_listings' AND column_name = 'stock_available') THEN
    ALTER TABLE marketplace_listings ADD COLUMN stock_available INTEGER;
  END IF;
  
  -- Drop scheduling fields
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'marketplace_listings' AND column_name = 'is_drop') THEN
    ALTER TABLE marketplace_listings ADD COLUMN is_drop BOOLEAN NOT NULL DEFAULT false;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'marketplace_listings' AND column_name = 'drop_start_time') THEN
    ALTER TABLE marketplace_listings ADD COLUMN drop_start_time TIMESTAMPTZ(6);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'marketplace_listings' AND column_name = 'drop_end_time') THEN
    ALTER TABLE marketplace_listings ADD COLUMN drop_end_time TIMESTAMPTZ(6);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'marketplace_listings' AND column_name = 'drop_status') THEN
    ALTER TABLE marketplace_listings ADD COLUMN drop_status VARCHAR(20);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'marketplace_listings' AND column_name = 'drop_teaser') THEN
    ALTER TABLE marketplace_listings ADD COLUMN drop_teaser TEXT;
  END IF;
  
  -- NFT-style metadata fields
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'marketplace_listings' AND column_name = 'drop_collection_name') THEN
    ALTER TABLE marketplace_listings ADD COLUMN drop_collection_name VARCHAR(255);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'marketplace_listings' AND column_name = 'drop_rarity') THEN
    ALTER TABLE marketplace_listings ADD COLUMN drop_rarity VARCHAR(20);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'marketplace_listings' AND column_name = 'drop_traits') THEN
    ALTER TABLE marketplace_listings ADD COLUMN drop_traits JSONB;
  END IF;
  
  -- Soft delete
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'marketplace_listings' AND column_name = 'deleted_at') THEN
    ALTER TABLE marketplace_listings ADD COLUMN deleted_at TIMESTAMPTZ(6);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_designs' AND column_name = 'deleted_at') THEN
    ALTER TABLE user_designs ADD COLUMN deleted_at TIMESTAMPTZ(6);
  END IF;
END $$;

-- ============================================
-- PART 3: Constraints
-- ============================================

-- Drop constraints if they exist, then recreate
ALTER TABLE marketplace_listings DROP CONSTRAINT IF EXISTS chk_drop_start_time_required;
ALTER TABLE marketplace_listings DROP CONSTRAINT IF EXISTS chk_drop_time_order;

-- Add drop validation constraints
ALTER TABLE marketplace_listings
ADD CONSTRAINT chk_drop_start_time_required 
CHECK (is_drop = false OR drop_start_time IS NOT NULL);

ALTER TABLE marketplace_listings
ADD CONSTRAINT chk_drop_time_order 
CHECK (drop_end_time IS NULL OR drop_start_time IS NULL OR drop_end_time > drop_start_time);

-- ============================================
-- PART 4: Indexes
-- ============================================

-- Credit Transactions Indexes
CREATE INDEX IF NOT EXISTS idx_credit_tx_user ON credit_transactions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_credit_tx_type ON credit_transactions(type);
CREATE INDEX IF NOT EXISTS idx_credit_tx_listing ON credit_transactions(related_listing_id);
CREATE INDEX IF NOT EXISTS idx_credit_tx_type_date ON credit_transactions(type, created_at DESC);

-- Marketplace Indexes
CREATE INDEX IF NOT EXISTS idx_marketplace_status ON marketplace_listings(status);
CREATE INDEX IF NOT EXISTS idx_marketplace_seller ON marketplace_listings(seller_id);
CREATE INDEX IF NOT EXISTS idx_marketplace_created ON marketplace_listings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_marketplace_design_set ON marketplace_listings(design_set_id);
CREATE INDEX IF NOT EXISTS idx_marketplace_status_date ON marketplace_listings(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_marketplace_popular ON marketplace_listings(status, total_sales DESC);
CREATE INDEX IF NOT EXISTS idx_marketplace_title_search ON marketplace_listings USING HASH (title);

-- Drop-specific Indexes
CREATE INDEX IF NOT EXISTS idx_marketplace_upcoming_drops ON marketplace_listings(is_drop, drop_start_time ASC) WHERE is_drop = true AND drop_status = 'upcoming';
CREATE INDEX IF NOT EXISTS idx_marketplace_live_drops ON marketplace_listings(is_drop, drop_status, drop_start_time DESC) WHERE is_drop = true AND drop_status = 'live';
CREATE INDEX IF NOT EXISTS idx_marketplace_drop_status ON marketplace_listings(drop_status) WHERE drop_status IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_marketplace_drop_collection ON marketplace_listings(drop_collection_name) WHERE is_drop = true AND drop_collection_name IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_marketplace_drop_rarity ON marketplace_listings(drop_rarity) WHERE is_drop = true AND drop_rarity IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_marketplace_drop_collection_status ON marketplace_listings(drop_collection_name, drop_status) WHERE is_drop = true AND drop_collection_name IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_marketplace_drop_rarity_status ON marketplace_listings(drop_rarity, drop_status) WHERE is_drop = true AND drop_rarity IS NOT NULL;

-- Design Purchases Indexes
CREATE INDEX IF NOT EXISTS idx_design_purchases_buyer ON design_set_purchases(buyer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_design_purchases_seller ON design_set_purchases(seller_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_design_purchases_ownership ON design_set_purchases(buyer_id, design_set_id);
CREATE INDEX IF NOT EXISTS idx_design_purchases_idempotency ON design_set_purchases(idempotency_key);

-- User Designs Indexes
CREATE INDEX IF NOT EXISTS idx_user_designs_user_id ON user_designs(user_id);
CREATE INDEX IF NOT EXISTS idx_user_designs_created_at ON user_designs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_designs_variant_type ON user_designs(variant_type);
CREATE INDEX IF NOT EXISTS idx_user_designs_set_id ON user_designs(design_set_id);
CREATE INDEX IF NOT EXISTS idx_user_designs_user_set ON user_designs(user_id, design_set_id);
CREATE INDEX IF NOT EXISTS idx_user_designs_gallery ON user_designs(user_id, created_at DESC, variant_type);
CREATE INDEX IF NOT EXISTS idx_user_designs_active ON user_designs(user_id, deleted_at);

-- Tags Indexes
CREATE INDEX IF NOT EXISTS idx_tag_name ON tags(name);
CREATE INDEX IF NOT EXISTS idx_tag_category ON tags(category);
CREATE INDEX IF NOT EXISTS idx_tag_popular ON tags(usage_count DESC);
CREATE INDEX IF NOT EXISTS idx_listing_tag_listing ON listing_tags(listing_id);
CREATE INDEX IF NOT EXISTS idx_listing_tag_tag ON listing_tags(tag_id);
CREATE INDEX IF NOT EXISTS idx_listing_tag_composite ON listing_tags(tag_id, listing_id);

-- ============================================
-- PART 5: Unique Constraints
-- ============================================

-- Partial unique: Only one active listing per design set
CREATE UNIQUE INDEX IF NOT EXISTS ux_active_listing_once 
ON marketplace_listings(design_set_id) 
WHERE status = 'active' AND deleted_at IS NULL;

-- Unique: Purchases (prevent duplicate purchases)
CREATE UNIQUE INDEX IF NOT EXISTS ux_design_purchases_unique 
ON design_set_purchases(listing_id, buyer_id);

-- Partial unique: Idempotency key
CREATE UNIQUE INDEX IF NOT EXISTS ux_purchases_idempotency 
ON design_set_purchases(idempotency_key)
WHERE idempotency_key IS NOT NULL;

-- Unique: Listing tags
CREATE UNIQUE INDEX IF NOT EXISTS ux_listing_tag_unique 
ON listing_tags(listing_id, tag_id);

-- ============================================
-- PART 6: Foreign Keys
-- ============================================

ALTER TABLE credit_transactions 
DROP CONSTRAINT IF EXISTS credit_transactions_user_id_fkey;
ALTER TABLE credit_transactions 
ADD CONSTRAINT credit_transactions_user_id_fkey 
FOREIGN KEY ("user_id") REFERENCES "credit_wallets"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE design_set_purchases 
DROP CONSTRAINT IF EXISTS design_set_purchases_listing_id_fkey;
ALTER TABLE design_set_purchases 
ADD CONSTRAINT design_set_purchases_listing_id_fkey 
FOREIGN KEY ("listing_id") REFERENCES "marketplace_listings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE listing_tags 
DROP CONSTRAINT IF EXISTS listing_tags_listing_id_fkey;
ALTER TABLE listing_tags 
ADD CONSTRAINT listing_tags_listing_id_fkey 
FOREIGN KEY ("listing_id") REFERENCES "marketplace_listings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE listing_tags 
DROP CONSTRAINT IF EXISTS listing_tags_tag_id_fkey;
ALTER TABLE listing_tags 
ADD CONSTRAINT listing_tags_tag_id_fkey 
FOREIGN KEY ("tag_id") REFERENCES "tags"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ============================================
-- PART 7: Comments
-- ============================================

COMMENT ON COLUMN marketplace_listings.is_drop IS 'Whether this listing is a scheduled scarce sales drop (managed by drops domain)';
COMMENT ON COLUMN marketplace_listings.drop_start_time IS 'When the drop goes live (required for drops)';
COMMENT ON COLUMN marketplace_listings.drop_end_time IS 'When the drop ends (NULL = no end time)';
COMMENT ON COLUMN marketplace_listings.drop_status IS 'Drop status: upcoming (before start), live (active), ended (after end or sold out)';
COMMENT ON COLUMN marketplace_listings.drop_teaser IS 'Preview/teaser text shown before drop goes live to build anticipation';
COMMENT ON COLUMN marketplace_listings.drop_collection_name IS 'Collection name for NFT-style grouping (drops only). Groups related drops into collections.';
COMMENT ON COLUMN marketplace_listings.drop_rarity IS 'Rarity tier for NFT-style metadata (drops only). Values: common, uncommon, rare, epic, legendary.';
COMMENT ON COLUMN marketplace_listings.drop_traits IS 'NFT-style traits/metadata (drops only). JSON array of {trait_type: string, value: string} objects.';

-- ============================================
-- COMPLETED
-- ============================================

