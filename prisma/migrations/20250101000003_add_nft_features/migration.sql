-- Migration: Add NFT-Style Features
-- Adds transfer history, secondary market listings, and activity tracking
-- Mirrors NFT wallet functionality without blockchain

-- Create drop_ownership_transfers table (provenance tracking)
CREATE TABLE IF NOT EXISTS drop_ownership_transfers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ownership_id UUID NOT NULL REFERENCES drop_ownership(id) ON DELETE CASCADE,
  from_owner_id VARCHAR(255) NOT NULL,
  to_owner_id VARCHAR(255) NOT NULL,
  transfer_type VARCHAR(20) NOT NULL CHECK (transfer_type IN ('purchase', 'transfer', 'gift', 'sale')),
  transfer_price INTEGER,
  transferred_at TIMESTAMPTZ(6) NOT NULL DEFAULT NOW(),
  note TEXT,
  transaction_id UUID,
  
  CONSTRAINT chk_drop_transfer_price CHECK (transfer_price IS NULL OR transfer_price > 0),
  CONSTRAINT chk_drop_transfer_owners CHECK (from_owner_id != to_owner_id)
);

-- Indexes for transfer history
CREATE INDEX IF NOT EXISTS idx_drop_transfer_ownership 
ON drop_ownership_transfers(ownership_id, transferred_at DESC);

CREATE INDEX IF NOT EXISTS idx_drop_transfer_from 
ON drop_ownership_transfers(from_owner_id, transferred_at DESC);

CREATE INDEX IF NOT EXISTS idx_drop_transfer_to 
ON drop_ownership_transfers(to_owner_id, transferred_at DESC);

CREATE INDEX IF NOT EXISTS idx_drop_transfer_type 
ON drop_ownership_transfers(transfer_type, transferred_at DESC);

-- Create drop_ownership_listings table (secondary market)
CREATE TABLE IF NOT EXISTS drop_ownership_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ownership_id UUID NOT NULL REFERENCES drop_ownership(id) ON DELETE CASCADE,
  seller_id VARCHAR(255) NOT NULL,
  price_credits INTEGER NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'sold', 'cancelled')),
  created_at TIMESTAMPTZ(6) NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ(6) NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ(6),
  buyer_id VARCHAR(255),
  purchase_transaction_id UUID,
  
  CONSTRAINT chk_drop_listing_price CHECK (price_credits > 0),
  CONSTRAINT ux_drop_listing_active UNIQUE (ownership_id, status) WHERE status = 'active'
);

-- Indexes for secondary market listings
CREATE INDEX IF NOT EXISTS idx_drop_listing_status 
ON drop_ownership_listings(status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_drop_listing_seller 
ON drop_ownership_listings(seller_id, status);

CREATE INDEX IF NOT EXISTS idx_drop_listing_price 
ON drop_ownership_listings(status, price_credits ASC) WHERE status = 'active';

CREATE INDEX IF NOT EXISTS idx_drop_listing_ownership 
ON drop_ownership_listings(ownership_id, status);

-- Create drop_ownership_activities table (activity feed)
CREATE TABLE IF NOT EXISTS drop_ownership_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ownership_id UUID NOT NULL REFERENCES drop_ownership(id) ON DELETE CASCADE,
  activity_type VARCHAR(20) NOT NULL CHECK (activity_type IN ('mint', 'transfer', 'list', 'sale', 'cancel', 'offer')),
  actor_id VARCHAR(255) NOT NULL,
  related_user_id VARCHAR(255),
  price INTEGER,
  created_at TIMESTAMPTZ(6) NOT NULL DEFAULT NOW(),
  metadata JSONB,
  
  CONSTRAINT chk_drop_activity_price CHECK (price IS NULL OR price > 0)
);

-- Indexes for activity feed
CREATE INDEX IF NOT EXISTS idx_drop_activity_ownership 
ON drop_ownership_activities(ownership_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_drop_activity_actor 
ON drop_ownership_activities(actor_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_drop_activity_type 
ON drop_ownership_activities(activity_type, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_drop_activity_recent 
ON drop_ownership_activities(created_at DESC);

-- Add comments
COMMENT ON TABLE drop_ownership_transfers IS 'NFT-style ownership transfer history. Tracks all transfers of ownership tokens between users (provenance tracking).';
COMMENT ON TABLE drop_ownership_listings IS 'Secondary market listings for owned tokens. Allows users to list their owned tokens for sale (like OpenSea).';
COMMENT ON TABLE drop_ownership_activities IS 'Activity log for ownership tokens (NFT-style activity feed). Tracks all events: purchases, transfers, listings, sales.';

