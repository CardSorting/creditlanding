-- Migration: Fix Active Listing Unique Constraint
-- Date: 2025-01-XX
-- Purpose: Update unique constraint to include seller_id
-- This allows different sellers to list the same design set, but prevents
-- the same seller from having multiple active listings for the same design set

-- Drop the old constraint if it exists
DROP INDEX IF EXISTS ux_active_listing_once;

-- Create the corrected unique constraint with seller_id
CREATE UNIQUE INDEX ux_active_listing_once 
ON marketplace_listings(design_set_id, seller_id) 
WHERE status = 'active' AND deleted_at IS NULL;

-- Add comment
COMMENT ON INDEX ux_active_listing_once IS 'Ensures only one active listing per design set per seller. Allows different sellers to list the same design set.';

