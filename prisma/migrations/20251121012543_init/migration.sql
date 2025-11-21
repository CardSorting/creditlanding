-- CreateEnum
CREATE TYPE "transaction_type" AS ENUM ('purchase_debit', 'sale_credit', 'credit_grant', 'refund');

-- CreateEnum
CREATE TYPE "listing_status" AS ENUM ('active', 'sold_out', 'inactive', 'removed');

-- CreateEnum
CREATE TYPE "design_variant_type" AS ENUM ('alpha', 'beta');

-- CreateTable
CREATE TABLE "credit_wallets" (
    "user_id" VARCHAR(255) NOT NULL,
    "balance" INTEGER NOT NULL DEFAULT 250,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "credit_wallets_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "credit_transactions" (
    "id" UUID NOT NULL,
    "user_id" VARCHAR(255) NOT NULL,
    "amount" INTEGER NOT NULL,
    "type" VARCHAR(32) NOT NULL,
    "related_listing_id" UUID,
    "counterparty_id" VARCHAR(255),
    "description" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "credit_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "marketplace_listings" (
    "id" UUID NOT NULL,
    "design_set_id" UUID NOT NULL,
    "seller_id" VARCHAR(255) NOT NULL,
    "seller_handle" VARCHAR(255),
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "price_credits" INTEGER NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'active',
    "total_sales" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "marketplace_listings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "design_set_purchases" (
    "id" UUID NOT NULL,
    "listing_id" UUID NOT NULL,
    "design_set_id" UUID NOT NULL,
    "buyer_id" VARCHAR(255) NOT NULL,
    "seller_id" VARCHAR(255) NOT NULL,
    "credits_spent" INTEGER NOT NULL,
    "idempotency_key" VARCHAR(512),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "design_set_purchases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_designs" (
    "id" UUID NOT NULL,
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

-- CreateTable
CREATE TABLE "tags" (
    "id" UUID NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "display_name" VARCHAR(50) NOT NULL,
    "category" VARCHAR(50),
    "usage_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tags_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "listing_tags" (
    "id" UUID NOT NULL,
    "listing_id" UUID NOT NULL,
    "tag_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "listing_tags_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_credit_tx_user" ON "credit_transactions"("user_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "idx_credit_tx_type" ON "credit_transactions"("type");

-- CreateIndex
CREATE INDEX "idx_credit_tx_listing" ON "credit_transactions"("related_listing_id");

-- CreateIndex
CREATE INDEX "idx_credit_tx_type_date" ON "credit_transactions"("type", "created_at" DESC);

-- CreateIndex
CREATE INDEX "idx_marketplace_status" ON "marketplace_listings"("status");

-- CreateIndex
CREATE INDEX "idx_marketplace_seller" ON "marketplace_listings"("seller_id");

-- CreateIndex
CREATE INDEX "idx_marketplace_created" ON "marketplace_listings"("created_at" DESC);

-- CreateIndex
CREATE INDEX "idx_marketplace_design_set" ON "marketplace_listings"("design_set_id");

-- CreateIndex
CREATE INDEX "idx_marketplace_status_date" ON "marketplace_listings"("status", "created_at" DESC);

-- CreateIndex
CREATE INDEX "idx_marketplace_popular" ON "marketplace_listings"("status", "total_sales" DESC);

-- CreateIndex
CREATE INDEX "idx_marketplace_title_search" ON "marketplace_listings" USING HASH ("title");

-- CreateIndex
CREATE INDEX "idx_design_purchases_buyer" ON "design_set_purchases"("buyer_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "idx_design_purchases_seller" ON "design_set_purchases"("seller_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "idx_design_purchases_ownership" ON "design_set_purchases"("buyer_id", "design_set_id");

-- CreateIndex
CREATE INDEX "idx_design_purchases_idempotency" ON "design_set_purchases"("idempotency_key");

-- CreateIndex
CREATE UNIQUE INDEX "ux_design_purchases_unique" ON "design_set_purchases"("listing_id", "buyer_id");

-- CreateIndex
CREATE INDEX "idx_user_designs_user_id" ON "user_designs"("user_id");

-- CreateIndex
CREATE INDEX "idx_user_designs_created_at" ON "user_designs"("created_at" DESC);

-- CreateIndex
CREATE INDEX "idx_user_designs_variant_type" ON "user_designs"("variant_type");

-- CreateIndex
CREATE INDEX "idx_user_designs_set_id" ON "user_designs"("design_set_id");

-- CreateIndex
CREATE INDEX "idx_user_designs_user_set" ON "user_designs"("user_id", "design_set_id");

-- CreateIndex
CREATE INDEX "idx_user_designs_gallery" ON "user_designs"("user_id", "created_at" DESC, "variant_type");

-- CreateIndex
CREATE INDEX "idx_user_designs_active" ON "user_designs"("user_id", "deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "tags_name_key" ON "tags"("name");

-- CreateIndex
CREATE INDEX "idx_tag_name" ON "tags"("name");

-- CreateIndex
CREATE INDEX "idx_tag_category" ON "tags"("category");

-- CreateIndex
CREATE INDEX "idx_tag_popular" ON "tags"("usage_count" DESC);

-- CreateIndex
CREATE INDEX "idx_listing_tag_listing" ON "listing_tags"("listing_id");

-- CreateIndex
CREATE INDEX "idx_listing_tag_tag" ON "listing_tags"("tag_id");

-- CreateIndex
CREATE INDEX "idx_listing_tag_composite" ON "listing_tags"("tag_id", "listing_id");

-- CreateIndex
CREATE UNIQUE INDEX "ux_listing_tag_unique" ON "listing_tags"("listing_id", "tag_id");

-- AddForeignKey
ALTER TABLE "credit_transactions" ADD CONSTRAINT "credit_transactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "credit_wallets"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "design_set_purchases" ADD CONSTRAINT "design_set_purchases_listing_id_fkey" FOREIGN KEY ("listing_id") REFERENCES "marketplace_listings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "listing_tags" ADD CONSTRAINT "listing_tags_listing_id_fkey" FOREIGN KEY ("listing_id") REFERENCES "marketplace_listings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "listing_tags" ADD CONSTRAINT "listing_tags_tag_id_fkey" FOREIGN KEY ("tag_id") REFERENCES "tags"("id") ON DELETE CASCADE ON UPDATE CASCADE;
