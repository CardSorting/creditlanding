-- Migration: Add Drop Trait Generation System
-- Date: 2025-01-25
-- Description: Adds schema for automated trait generation, avatar generation, and curation

-- Add trait generation metadata fields to marketplace_listings
ALTER TABLE marketplace_listings 
ADD COLUMN IF NOT EXISTS drop_trait_config JSONB,
ADD COLUMN IF NOT EXISTS drop_generated_traits JSONB,
ADD COLUMN IF NOT EXISTS drop_generation_status VARCHAR(20) DEFAULT 'pending',
ADD COLUMN IF NOT EXISTS drop_generation_progress INTEGER DEFAULT 0 CHECK (drop_generation_progress >= 0 AND drop_generation_progress <= 100),
ADD COLUMN IF NOT EXISTS drop_curation_status VARCHAR(20) DEFAULT 'pending',
ADD COLUMN IF NOT EXISTS drop_curation_report JSONB,
ADD COLUMN IF NOT EXISTS drop_curation_score INTEGER CHECK (drop_curation_score >= 0 AND drop_curation_score <= 100),
ADD COLUMN IF NOT EXISTS drop_curation_approved_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS drop_curation_approved_by UUID;

-- Create table for pre-generated avatars
CREATE TABLE IF NOT EXISTS drop_generated_avatars (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES marketplace_listings(id) ON DELETE CASCADE,
  token_number INTEGER NOT NULL,
  traits JSONB NOT NULL,
  rarity VARCHAR(20) NOT NULL CHECK (rarity IN ('common', 'uncommon', 'rare', 'epic', 'legendary')),
  rarity_score DECIMAL(10, 4),
  avatar_image_url TEXT NOT NULL,
  generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  assigned_to_token_id UUID REFERENCES drop_ownership(id),
  UNIQUE(listing_id, token_number)
);

-- Create indexes for drop_generated_avatars
CREATE INDEX IF NOT EXISTS idx_drop_avatars_listing ON drop_generated_avatars(listing_id);
CREATE INDEX IF NOT EXISTS idx_drop_avatars_token ON drop_generated_avatars(assigned_to_token_id);
CREATE INDEX IF NOT EXISTS idx_drop_avatars_unassigned ON drop_generated_avatars(listing_id, assigned_to_token_id) WHERE assigned_to_token_id IS NULL;
CREATE INDEX IF NOT EXISTS idx_drop_avatars_rarity ON drop_generated_avatars(listing_id, rarity);
CREATE INDEX IF NOT EXISTS idx_drop_avatars_token_number ON drop_generated_avatars(listing_id, token_number);

-- Create indexes for generation status queries
CREATE INDEX IF NOT EXISTS idx_marketplace_generation_status ON marketplace_listings(drop_generation_status) WHERE drop_generation_status IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_marketplace_curation_status ON marketplace_listings(drop_curation_status) WHERE drop_curation_status IS NOT NULL;

-- Add comments for documentation
COMMENT ON COLUMN marketplace_listings.drop_trait_config IS 'Configuration for trait generation (styleId, rarityDistribution, etc.)';
COMMENT ON COLUMN marketplace_listings.drop_generated_traits IS 'Pre-generated trait combinations (legacy, use drop_generated_avatars table)';
COMMENT ON COLUMN marketplace_listings.drop_generation_status IS 'Status: pending, generating, completed, failed';
COMMENT ON COLUMN marketplace_listings.drop_generation_progress IS 'Generation progress 0-100';
COMMENT ON COLUMN marketplace_listings.drop_curation_status IS 'Curation status: pending, approved, rejected, requires_review';
COMMENT ON COLUMN marketplace_listings.drop_curation_report IS 'Curation validation results and recommendations';
COMMENT ON COLUMN marketplace_listings.drop_curation_score IS 'Curation quality score 0-100';

COMMENT ON TABLE drop_generated_avatars IS 'Pre-generated avatars for drop collections with traits and rarity';
COMMENT ON COLUMN drop_generated_avatars.token_number IS 'Token number in the drop collection (1-based)';
COMMENT ON COLUMN drop_generated_avatars.traits IS 'JSON array of {trait_type, value} objects';
COMMENT ON COLUMN drop_generated_avatars.rarity IS 'Rarity tier: common, uncommon, rare, epic, legendary';
COMMENT ON COLUMN drop_generated_avatars.rarity_score IS 'Calculated rarity score (higher = rarer)';
COMMENT ON COLUMN drop_generated_avatars.assigned_to_token_id IS 'References drop_ownership.id when token is purchased';

