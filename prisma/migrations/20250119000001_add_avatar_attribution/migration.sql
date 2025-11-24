-- Add creator attribution fields to avatar_forge_requests table
-- Implements industry standards: C2PA, IPTC/EXIF, CRediT, Creative Commons

-- Core attribution fields
ALTER TABLE avatar_forge_requests
ADD COLUMN original_creator_id VARCHAR(255),
ADD COLUMN original_avatar_id UUID REFERENCES avatar_forge_requests(id),
ADD COLUMN attribution_type VARCHAR(20) DEFAULT 'original';

-- C2PA Content Credentials
ALTER TABLE avatar_forge_requests
ADD COLUMN content_credentials JSONB,
ADD COLUMN c2pa_manifest_url TEXT;

-- IPTC/EXIF Metadata fields
ALTER TABLE avatar_forge_requests
ADD COLUMN creator_name VARCHAR(255),
ADD COLUMN copyright_notice TEXT,
ADD COLUMN rights_usage_terms VARCHAR(255),
ADD COLUMN source_url TEXT,
ADD COLUMN license_identifier VARCHAR(100);

-- Contributor roles (CRediT taxonomy)
ALTER TABLE avatar_forge_requests
ADD COLUMN contributor_roles JSONB;

-- Provenance chain
ALTER TABLE avatar_forge_requests
ADD COLUMN provenance_chain JSONB;

-- Verification fields
ALTER TABLE avatar_forge_requests
ADD COLUMN attribution_verified_at TIMESTAMPTZ,
ADD COLUMN attribution_verification_method VARCHAR(20);

-- Create indexes for performance
CREATE INDEX idx_avatar_original_creator ON avatar_forge_requests(original_creator_id);
CREATE INDEX idx_avatar_original ON avatar_forge_requests(original_avatar_id);
CREATE INDEX idx_avatar_attribution_type ON avatar_forge_requests(attribution_type);
CREATE INDEX idx_avatar_license ON avatar_forge_requests(license_identifier);

-- Add comment explaining the fields
COMMENT ON COLUMN avatar_forge_requests.original_creator_id IS 'Original creator user ID for attribution (C2PA/IPTC standard)';
COMMENT ON COLUMN avatar_forge_requests.content_credentials IS 'C2PA Content Credentials JSON (Coalition for Content Provenance and Authenticity)';
COMMENT ON COLUMN avatar_forge_requests.contributor_roles IS 'CRediT Contributor Roles Taxonomy JSON array';

