-- Migration: Enum Migration Preparation
-- Date: 2025-01-15
-- Purpose: Prepare for migrating String types to Enums
-- This migration adds check constraints to ensure data consistency before enum migration

-- ============================================
-- TRANSACTION TYPE VALIDATION
-- ============================================
-- Ensure all transaction types match the enum values before migration

-- Add check constraint for transaction types
ALTER TABLE credit_transactions 
DROP CONSTRAINT IF EXISTS chk_credit_transactions_type_valid;

ALTER TABLE credit_transactions 
ADD CONSTRAINT chk_credit_transactions_type_valid 
CHECK (type IN ('purchase_debit', 'sale_credit', 'credit_grant', 'refund'));

-- ============================================
-- LISTING STATUS VALIDATION
-- ============================================
-- Ensure all listing statuses match the enum values before migration

-- Add check constraint for listing status
ALTER TABLE marketplace_listings 
DROP CONSTRAINT IF EXISTS chk_marketplace_listings_status_valid;

ALTER TABLE marketplace_listings 
ADD CONSTRAINT chk_marketplace_listings_status_valid 
CHECK (status IN ('active', 'sold_out', 'inactive', 'removed'));

-- ============================================
-- DROP STATUS VALIDATION
-- ============================================
-- Ensure all drop statuses are valid

ALTER TABLE marketplace_listings 
DROP CONSTRAINT IF EXISTS chk_marketplace_listings_drop_status_valid;

ALTER TABLE marketplace_listings 
ADD CONSTRAINT chk_marketplace_listings_drop_status_valid 
CHECK (drop_status IS NULL OR drop_status IN ('upcoming', 'live', 'ended'));

-- ============================================
-- DROP RARITY VALIDATION
-- ============================================
-- Ensure all drop rarities are valid

ALTER TABLE marketplace_listings 
DROP CONSTRAINT IF EXISTS chk_marketplace_listings_drop_rarity_valid;

ALTER TABLE marketplace_listings 
ADD CONSTRAINT chk_marketplace_listings_drop_rarity_valid 
CHECK (drop_rarity IS NULL OR drop_rarity IN ('common', 'uncommon', 'rare', 'epic', 'legendary'));

-- ============================================
-- TRANSFER TYPE VALIDATION
-- ============================================
-- Ensure all transfer types are valid

ALTER TABLE drop_ownership_transfers 
DROP CONSTRAINT IF EXISTS chk_drop_transfers_type_valid;

ALTER TABLE drop_ownership_transfers 
ADD CONSTRAINT chk_drop_transfers_type_valid 
CHECK (transfer_type IN ('purchase', 'transfer', 'gift', 'sale'));

-- ============================================
-- ACTIVITY TYPE VALIDATION
-- ============================================
-- Ensure all activity types are valid

ALTER TABLE drop_ownership_activities 
DROP CONSTRAINT IF EXISTS chk_drop_activities_type_valid;

ALTER TABLE drop_ownership_activities 
ADD CONSTRAINT chk_drop_activities_type_valid 
CHECK (activity_type IN ('mint', 'transfer', 'list', 'sale', 'cancel', 'offer'));

-- ============================================
-- LISTING STATUS VALIDATION (Drop Ownership Listings)
-- ============================================

ALTER TABLE drop_ownership_listings 
DROP CONSTRAINT IF EXISTS chk_drop_listings_status_valid;

ALTER TABLE drop_ownership_listings 
ADD CONSTRAINT chk_drop_listings_status_valid 
CHECK (status IN ('active', 'sold', 'cancelled'));

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON CONSTRAINT chk_credit_transactions_type_valid ON credit_transactions IS 
'Validates transaction types match enum values before migration';

COMMENT ON CONSTRAINT chk_marketplace_listings_status_valid ON marketplace_listings IS 
'Validates listing statuses match enum values before migration';

-- ============================================
-- VALIDATION QUERY
-- ============================================
-- Run this query to check for any invalid values before enum migration:
--
-- SELECT 'credit_transactions' as table_name, type, COUNT(*) 
-- FROM credit_transactions 
-- WHERE type NOT IN ('purchase_debit', 'sale_credit', 'credit_grant', 'refund')
-- GROUP BY type
-- UNION ALL
-- SELECT 'marketplace_listings' as table_name, status, COUNT(*) 
-- FROM marketplace_listings 
-- WHERE status NOT IN ('active', 'sold_out', 'inactive', 'removed')
-- GROUP BY status;

