-- Migration: Add NFT Metadata Fields (if missing)
-- This migration ensures drop_collection_name, drop_rarity, and drop_traits exist
-- Safe to run multiple times (uses IF NOT EXISTS)

-- Add NFT-style metadata fields if they don't exist
DO $$ 
BEGIN
  -- Collection name
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'marketplace_listings' AND column_name = 'drop_collection_name'
  ) THEN
    ALTER TABLE marketplace_listings 
    ADD COLUMN drop_collection_name VARCHAR(255);
    
    RAISE NOTICE 'Added drop_collection_name column';
  ELSE
    RAISE NOTICE 'drop_collection_name already exists';
  END IF;
  
  -- Rarity
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'marketplace_listings' AND column_name = 'drop_rarity'
  ) THEN
    ALTER TABLE marketplace_listings 
    ADD COLUMN drop_rarity VARCHAR(20);
    
    RAISE NOTICE 'Added drop_rarity column';
  ELSE
    RAISE NOTICE 'drop_rarity already exists';
  END IF;
  
  -- Traits (JSONB)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'marketplace_listings' AND column_name = 'drop_traits'
  ) THEN
    ALTER TABLE marketplace_listings 
    ADD COLUMN drop_traits JSONB;
    
    RAISE NOTICE 'Added drop_traits column';
  ELSE
    RAISE NOTICE 'drop_traits already exists';
  END IF;
END $$;

-- Add indexes for NFT metadata (if they don't exist)
CREATE INDEX IF NOT EXISTS idx_marketplace_drop_collection 
ON marketplace_listings(drop_collection_name) 
WHERE is_drop = true AND drop_collection_name IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_marketplace_drop_rarity 
ON marketplace_listings(drop_rarity) 
WHERE is_drop = true AND drop_rarity IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_marketplace_drop_collection_status 
ON marketplace_listings(drop_collection_name, drop_status) 
WHERE is_drop = true AND drop_collection_name IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_marketplace_drop_rarity_status 
ON marketplace_listings(drop_rarity, drop_status) 
WHERE is_drop = true AND drop_rarity IS NOT NULL;

-- Add comments
COMMENT ON COLUMN marketplace_listings.drop_collection_name IS 'Collection name for NFT-style grouping (drops only). Groups related drops into collections.';
COMMENT ON COLUMN marketplace_listings.drop_rarity IS 'Rarity tier for NFT-style metadata (drops only). Values: common, uncommon, rare, epic, legendary.';
COMMENT ON COLUMN marketplace_listings.drop_traits IS 'NFT-style traits/metadata (drops only). JSON array of {trait_type: string, value: string} objects.';

