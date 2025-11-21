-- Migration: Enum Migration Implementation
-- Date: 2025-01-15
-- Purpose: Migrate String types to PostgreSQL ENUMs for type safety and performance
-- This is a safe, reversible migration that can be applied incrementally

-- ============================================
-- STEP 1: CREATE ENUMS (if not exists)
-- ============================================

-- Transaction Type Enum
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'transaction_type_enum') THEN
    CREATE TYPE transaction_type_enum AS ENUM (
      'purchase_debit', 
      'sale_credit', 
      'credit_grant', 
      'refund'
    );
  END IF;
END $$;

-- Listing Status Enum
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'listing_status_enum') THEN
    CREATE TYPE listing_status_enum AS ENUM (
      'active', 
      'sold_out', 
      'inactive', 
      'removed'
    );
  END IF;
END $$;

-- Drop Status Enum
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'drop_status_enum') THEN
    CREATE TYPE drop_status_enum AS ENUM (
      'upcoming', 
      'live', 
      'ended'
    );
  END IF;
END $$;

-- Drop Rarity Enum
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'drop_rarity_enum') THEN
    CREATE TYPE drop_rarity_enum AS ENUM (
      'common', 
      'uncommon', 
      'rare', 
      'epic', 
      'legendary'
    );
  END IF;
END $$;

-- Transfer Type Enum
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'transfer_type_enum') THEN
    CREATE TYPE transfer_type_enum AS ENUM (
      'purchase', 
      'transfer', 
      'gift', 
      'sale'
    );
  END IF;
END $$;

-- Activity Type Enum
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'activity_type_enum') THEN
    CREATE TYPE activity_type_enum AS ENUM (
      'mint', 
      'transfer', 
      'list', 
      'sale', 
      'cancel', 
      'offer'
    );
  END IF;
END $$;

-- ============================================
-- STEP 2: VALIDATE DATA BEFORE MIGRATION
-- ============================================
-- This step ensures all data is valid before migration
-- Run these queries to check for invalid data:

-- Check for invalid transaction types
DO $$
DECLARE
  v_invalid_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_invalid_count
  FROM credit_transactions
  WHERE type NOT IN ('purchase_debit', 'sale_credit', 'credit_grant', 'refund');
  
  IF v_invalid_count > 0 THEN
    RAISE EXCEPTION 'Found % invalid transaction types. Please fix data before migration.', v_invalid_count;
  END IF;
END $$;

-- Check for invalid listing statuses
DO $$
DECLARE
  v_invalid_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_invalid_count
  FROM marketplace_listings
  WHERE status NOT IN ('active', 'sold_out', 'inactive', 'removed');
  
  IF v_invalid_count > 0 THEN
    RAISE EXCEPTION 'Found % invalid listing statuses. Please fix data before migration.', v_invalid_count;
  END IF;
END $$;

-- ============================================
-- STEP 3: MIGRATE COLUMNS (OPTIONAL - COMMENTED OUT)
-- ============================================
-- Uncomment these sections when ready to migrate
-- Migration should be done during maintenance window

/*
-- Migrate credit_transactions.type
ALTER TABLE credit_transactions 
ADD COLUMN type_enum transaction_type_enum;

UPDATE credit_transactions 
SET type_enum = type::transaction_type_enum;

ALTER TABLE credit_transactions 
ALTER COLUMN type_enum SET NOT NULL;

-- Create index before dropping old column
CREATE INDEX idx_credit_tx_type_enum ON credit_transactions(type_enum);

-- Drop old column and rename
ALTER TABLE credit_transactions 
DROP COLUMN type,
RENAME COLUMN type_enum TO type;

-- Drop check constraint (replaced by enum)
ALTER TABLE credit_transactions 
DROP CONSTRAINT IF EXISTS chk_credit_transactions_type_valid;
*/

-- ============================================
-- STEP 4: HELPER FUNCTIONS FOR ENUM MIGRATION
-- ============================================

-- Function to safely cast string to enum (with validation)
CREATE OR REPLACE FUNCTION safe_cast_to_transaction_type(
  p_value VARCHAR(32)
)
RETURNS transaction_type_enum AS $$
BEGIN
  IF p_value NOT IN ('purchase_debit', 'sale_credit', 'credit_grant', 'refund') THEN
    RAISE EXCEPTION 'Invalid transaction type: %', p_value;
  END IF;
  RETURN p_value::transaction_type_enum;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to check if enum migration is complete
CREATE OR REPLACE FUNCTION enum_migration_status()
RETURNS TABLE(
  table_name TEXT,
  column_name TEXT,
  current_type TEXT,
  target_enum TEXT,
  migration_status TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    'credit_transactions'::TEXT,
    'type'::TEXT,
    data_type::TEXT,
    'transaction_type_enum'::TEXT,
    CASE 
      WHEN data_type = 'USER-DEFINED' THEN 'MIGRATED'
      ELSE 'PENDING'
    END::TEXT
  FROM information_schema.columns
  WHERE table_name = 'credit_transactions' AND column_name = 'type'
  UNION ALL
  SELECT 
    'marketplace_listings'::TEXT,
    'status'::TEXT,
    data_type::TEXT,
    'listing_status_enum'::TEXT,
    CASE 
      WHEN data_type = 'USER-DEFINED' THEN 'MIGRATED'
      ELSE 'PENDING'
    END::TEXT
  FROM information_schema.columns
  WHERE table_name = 'marketplace_listings' AND column_name = 'status';
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON TYPE transaction_type_enum IS 'Transaction type enum (replaces VARCHAR type)';
COMMENT ON TYPE listing_status_enum IS 'Listing status enum (replaces VARCHAR type)';
COMMENT ON TYPE drop_status_enum IS 'Drop status enum (replaces VARCHAR type)';
COMMENT ON TYPE drop_rarity_enum IS 'Drop rarity enum (replaces VARCHAR type)';
COMMENT ON FUNCTION enum_migration_status IS 'Check status of enum migration for all columns';

-- ============================================
-- NOTES
-- ============================================
-- This migration creates enums but does NOT migrate columns yet
-- To complete migration:
-- 1. Review and uncomment STEP 3 sections
-- 2. Run during maintenance window
-- 3. Update application code to use enum types
-- 4. Regenerate Prisma client
-- 5. Test thoroughly before deploying
--
-- Rollback: Keep old VARCHAR columns until migration is verified
-- Use enum_migration_status() function to check migration progress

