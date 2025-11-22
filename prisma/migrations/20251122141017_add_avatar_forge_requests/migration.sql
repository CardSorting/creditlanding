/*
  Warnings:

  - You are about to drop the column `created_at` on the `drop_ownership_transfers` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "idx_design_purchases_seller_listing";

-- DropIndex
DROP INDEX "idx_v_user_collections_owner_acquired";

-- DropIndex
DROP INDEX "idx_drop_activity_type";

-- DropIndex
DROP INDEX "idx_drop_listing_ownership";

-- DropIndex
DROP INDEX "idx_drop_listing_price";

-- DropIndex
DROP INDEX "idx_drop_listing_seller";

-- DropIndex
DROP INDEX "idx_drop_listing_status";

-- DropIndex
DROP INDEX "idx_drop_transfer_type";

-- DropIndex
DROP INDEX "idx_user_designs_set_variant";

-- AlterTable
ALTER TABLE "credit_transactions" ALTER COLUMN "id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "design_set_purchases" ALTER COLUMN "id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "drop_ownership" ALTER COLUMN "id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "drop_ownership_activities" ALTER COLUMN "id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "drop_ownership_listings" ALTER COLUMN "id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "drop_ownership_transfers" DROP COLUMN "created_at",
ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "transfer_type" DROP DEFAULT;

-- AlterTable
ALTER TABLE "listing_tags" ALTER COLUMN "id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "marketplace_listings" ALTER COLUMN "id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "tags" ALTER COLUMN "id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "user_designs" ALTER COLUMN "id" DROP DEFAULT;

-- DropEnum
DROP TYPE "activity_type_enum";

-- DropEnum
DROP TYPE "drop_rarity_enum";

-- DropEnum
DROP TYPE "drop_status_enum";

-- DropEnum
DROP TYPE "transfer_type_enum";

-- CreateTable
CREATE TABLE "avatar_forge_requests" (
    "id" UUID NOT NULL,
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
