-- Migration: Add drop scheduling fields to marketplace_listings
-- This enables sellers to schedule scarce sales drops with countdown timers

-- Add stock management fields (if they don't exist)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'marketplace_listings' AND column_name = 'stock_limit'
  ) THEN
    ALTER TABLE marketplace_listings 
    ADD COLUMN stock_limit INTEGER CHECK (stock_limit IS NULL OR stock_limit > 0);
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'marketplace_listings' AND column_name = 'stock_available'
  ) THEN
    ALTER TABLE marketplace_listings 
    ADD COLUMN stock_available INTEGER CHECK (stock_available IS NULL OR stock_available >= 0);
  END IF;
END $$;

-- Add drop scheduling fields
ALTER TABLE marketplace_listings 
ADD COLUMN IF NOT EXISTS is_drop BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS drop_start_time TIMESTAMPTZ(6),
ADD COLUMN IF NOT EXISTS drop_end_time TIMESTAMPTZ(6),
ADD COLUMN IF NOT EXISTS drop_status VARCHAR(20) CHECK (drop_status IS NULL OR drop_status IN ('upcoming', 'live', 'ended')),
ADD COLUMN IF NOT EXISTS drop_teaser TEXT;

-- Add constraint: if is_drop is true, drop_start_time must be set
ALTER TABLE marketplace_listings
ADD CONSTRAINT chk_drop_start_time_required 
CHECK (is_drop = false OR drop_start_time IS NOT NULL);

-- Add constraint: drop_end_time must be after drop_start_time if both are set
ALTER TABLE marketplace_listings
ADD CONSTRAINT chk_drop_time_order 
CHECK (drop_end_time IS NULL OR drop_start_time IS NULL OR drop_end_time > drop_start_time);

-- Create indexes for efficient drop queries
CREATE INDEX IF NOT EXISTS idx_marketplace_upcoming_drops 
ON marketplace_listings(is_drop, drop_start_time ASC) 
WHERE is_drop = true AND drop_status = 'upcoming';

CREATE INDEX IF NOT EXISTS idx_marketplace_live_drops 
ON marketplace_listings(is_drop, drop_status, drop_start_time DESC) 
WHERE is_drop = true AND drop_status = 'live';

CREATE INDEX IF NOT EXISTS idx_marketplace_drop_status 
ON marketplace_listings(drop_status) 
WHERE drop_status IS NOT NULL;

-- Add comment explaining drop functionality
COMMENT ON COLUMN marketplace_listings.is_drop IS 'Whether this listing is a scheduled scarce sales drop';
COMMENT ON COLUMN marketplace_listings.drop_start_time IS 'When the drop goes live (required for drops)';
COMMENT ON COLUMN marketplace_listings.drop_end_time IS 'When the drop ends (NULL = no end time)';
COMMENT ON COLUMN marketplace_listings.drop_status IS 'Drop status: upcoming (before start), live (active), ended (after end or sold out)';
COMMENT ON COLUMN marketplace_listings.drop_teaser IS 'Preview/teaser text shown before drop goes live to build anticipation';

