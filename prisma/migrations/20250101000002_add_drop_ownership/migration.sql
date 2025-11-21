-- Migration: Add Drop Ownership Table
-- Creates NFT-style ownership tracking for drops
-- Each purchase creates a unique ownership token (like NFT token IDs)

-- Create drop_ownership table
CREATE TABLE IF NOT EXISTS drop_ownership (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES marketplace_listings(id) ON DELETE CASCADE,
  design_set_id UUID NOT NULL,
  owner_id VARCHAR(255) NOT NULL,
  purchase_id UUID NOT NULL REFERENCES design_set_purchases(id) ON DELETE CASCADE,
  token_number INTEGER NOT NULL,
  acquired_at TIMESTAMPTZ(6) NOT NULL DEFAULT NOW(),
  purchase_price INTEGER NOT NULL,
  created_at TIMESTAMPTZ(6) NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ(6) NOT NULL DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT ux_drop_ownership_purchase UNIQUE (purchase_id),
  CONSTRAINT ux_drop_ownership_token UNIQUE (listing_id, token_number),
  CONSTRAINT chk_drop_ownership_token_number CHECK (token_number > 0),
  CONSTRAINT chk_drop_ownership_price CHECK (purchase_price > 0)
);

-- Indexes for efficient queries
CREATE INDEX IF NOT EXISTS idx_drop_ownership_owner 
ON drop_ownership(owner_id, acquired_at DESC);

CREATE INDEX IF NOT EXISTS idx_drop_ownership_listing 
ON drop_ownership(listing_id, token_number ASC);

CREATE INDEX IF NOT EXISTS idx_drop_ownership_design_set 
ON drop_ownership(design_set_id);

CREATE INDEX IF NOT EXISTS idx_drop_ownership_owner_set 
ON drop_ownership(owner_id, design_set_id);

CREATE INDEX IF NOT EXISTS idx_drop_ownership_owner_listing 
ON drop_ownership(owner_id, listing_id);

-- Add comments
COMMENT ON TABLE drop_ownership IS 'NFT-style drop ownership tracking. Each purchase creates a unique ownership token (similar to NFT token IDs).';
COMMENT ON COLUMN drop_ownership.id IS 'Unique ownership token ID (like NFT token ID)';
COMMENT ON COLUMN drop_ownership.token_number IS 'Token number within the drop collection (1, 2, 3...). Represents the mint number/edition number.';
COMMENT ON COLUMN drop_ownership.acquired_at IS 'When this token was acquired (minted)';
COMMENT ON COLUMN drop_ownership.purchase_price IS 'Purchase price at time of acquisition (for provenance)';

