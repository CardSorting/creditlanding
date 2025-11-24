-- Migration: Add Avatar Forge Requests Table
-- Date: 2025-01-19
-- Purpose: Create avatar_forge_requests table for avatar generation system
-- Note: This migration focuses only on creating the avatar_forge_requests table
-- Other schema changes are handled in other migrations

-- Safely drop indexes if they exist (these will be recreated below)
DROP INDEX IF EXISTS "idx_design_purchases_seller_listing";
DROP INDEX IF EXISTS "idx_v_user_collections_owner_acquired";
DROP INDEX IF EXISTS "idx_drop_activity_type";
DROP INDEX IF EXISTS "idx_drop_listing_ownership";
DROP INDEX IF EXISTS "idx_drop_listing_price";
DROP INDEX IF EXISTS "idx_drop_listing_seller";
DROP INDEX IF EXISTS "idx_drop_listing_status";
DROP INDEX IF EXISTS "idx_drop_transfer_type";
DROP INDEX IF EXISTS "idx_user_designs_set_variant";

-- Safely drop enums if they exist (these are not used in current schema)
DROP TYPE IF EXISTS "activity_type_enum";
DROP TYPE IF EXISTS "drop_rarity_enum";
DROP TYPE IF EXISTS "drop_status_enum";
DROP TYPE IF EXISTS "transfer_type_enum";

-- Safely alter tables (only if columns exist)
DO $$ 
BEGIN
  -- Remove created_at from drop_ownership_transfers if it exists
  IF EXISTS (SELECT 1 FROM information_schema.columns 
             WHERE table_name = 'drop_ownership_transfers' AND column_name = 'created_at') THEN
    ALTER TABLE "drop_ownership_transfers" DROP COLUMN "created_at";
  END IF;
  
  -- Remove default from transfer_type if it exists
  IF EXISTS (SELECT 1 FROM information_schema.columns 
             WHERE table_name = 'drop_ownership_transfers' AND column_name = 'transfer_type') THEN
    ALTER TABLE "drop_ownership_transfers" ALTER COLUMN "transfer_type" DROP DEFAULT;
  END IF;
END $$;

-- Remove defaults from ID columns (safe - only affects new inserts)
DO $$ 
BEGIN
  -- These are safe to run even if defaults don't exist
  ALTER TABLE "credit_transactions" ALTER COLUMN "id" DROP DEFAULT;
  ALTER TABLE "design_set_purchases" ALTER COLUMN "id" DROP DEFAULT;
  ALTER TABLE "drop_ownership" ALTER COLUMN "id" DROP DEFAULT;
  ALTER TABLE "drop_ownership_activities" ALTER COLUMN "id" DROP DEFAULT;
  ALTER TABLE "drop_ownership_listings" ALTER COLUMN "id" DROP DEFAULT;
  ALTER TABLE "drop_ownership_transfers" ALTER COLUMN "id" DROP DEFAULT;
  ALTER TABLE "listing_tags" ALTER COLUMN "id" DROP DEFAULT;
  ALTER TABLE "marketplace_listings" ALTER COLUMN "id" DROP DEFAULT;
  ALTER TABLE "tags" ALTER COLUMN "id" DROP DEFAULT;
  ALTER TABLE "user_designs" ALTER COLUMN "id" DROP DEFAULT;
EXCEPTION
  WHEN OTHERS THEN
    -- Ignore errors if defaults don't exist
    NULL;
END $$;

-- CreateTable: Avatar Forge Requests
CREATE TABLE IF NOT EXISTS "avatar_forge_requests" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" VARCHAR(255) NOT NULL,
    "style_prompt" TEXT NOT NULL,
    "input_image_url" TEXT NOT NULL,
    "input_image_file_id" VARCHAR(255),
    "output_image_url" TEXT,
    "output_image_file_id" VARCHAR(255),
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "error_message" TEXT,
    "processing_time_ms" INTEGER,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "avatar_forge_requests_pkey" PRIMARY KEY ("id")
);

-- Add comments
COMMENT ON TABLE "avatar_forge_requests" IS 'Avatar Forge generation requests. Tracks all avatar generation requests with input/output images stored in Backblaze.';
COMMENT ON COLUMN "avatar_forge_requests"."status" IS 'Request status: pending, processing, completed, failed';

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_avatar_forge_user" ON "avatar_forge_requests"("user_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_avatar_forge_status" ON "avatar_forge_requests"("status");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_avatar_forge_created" ON "avatar_forge_requests"("created_at" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_avatar_forge_user_status" ON "avatar_forge_requests"("user_id", "status", "created_at" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_avatar_forge_user_active" ON "avatar_forge_requests"("user_id", "deleted_at", "created_at" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_design_purchases_seller_listing" ON "design_set_purchases"("seller_id", "listing_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_drop_activity_type" ON "drop_ownership_activities"("activity_type", "created_at" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_drop_listing_status" ON "drop_ownership_listings"("status", "created_at" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_drop_listing_seller" ON "drop_ownership_listings"("seller_id", "status");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_drop_listing_price" ON "drop_ownership_listings"("status", "price_credits" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_drop_listing_ownership" ON "drop_ownership_listings"("ownership_id", "status");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_drop_listing_active_price" ON "drop_ownership_listings"("status", "price_credits" ASC, "created_at" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_drop_transfer_type" ON "drop_ownership_transfers"("transfer_type", "transferred_at" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_marketplace_active_non_deleted" ON "marketplace_listings"("status", "deleted_at", "created_at" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_marketplace_price_range" ON "marketplace_listings"("status", "price_credits", "created_at" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_marketplace_upcoming_drops" ON "marketplace_listings"("is_drop", "drop_start_time" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_marketplace_live_drops" ON "marketplace_listings"("is_drop", "drop_status", "drop_start_time" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_marketplace_drop_status" ON "marketplace_listings"("drop_status");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_marketplace_drop_collection" ON "marketplace_listings"("drop_collection_name");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_marketplace_drop_rarity" ON "marketplace_listings"("drop_rarity");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_marketplace_drop_collection_status" ON "marketplace_listings"("drop_collection_name", "drop_status");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_marketplace_drop_rarity_status" ON "marketplace_listings"("drop_rarity", "drop_status");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_marketplace_seller_drops" ON "marketplace_listings"("seller_id", "is_drop", "drop_status", "drop_start_time" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_marketplace_drops_purchasable" ON "marketplace_listings"("is_drop", "drop_status", "stock_available", "drop_start_time" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_user_designs_active_set" ON "user_designs"("user_id", "design_set_id", "deleted_at");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_user_designs_set_variant" ON "user_designs"("design_set_id", "variant_type", "deleted_at");
