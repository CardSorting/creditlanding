-- Migration: Add Checkout Sessions Table
-- Date: 2025-01-27
-- Purpose: Add checkout_sessions table that exists in Prisma schema but missing from migrations
-- Note: This table is currently created via service initialization code

-- Create checkout_sessions table
CREATE TABLE IF NOT EXISTS checkout_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(255) NOT NULL,
  design_set_id UUID NOT NULL,
  step VARCHAR(20) NOT NULL DEFAULT 'information' CHECK (step IN ('information', 'review', 'confirmation')),
  variant_type VARCHAR(10) CHECK (variant_type IN ('alpha', 'beta', 'both')),
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0 AND quantity <= 10),
  shipping_name VARCHAR(255),
  shipping_email VARCHAR(255),
  shipping_address_line1 VARCHAR(255),
  shipping_address_line2 VARCHAR(255),
  shipping_city VARCHAR(100),
  shipping_state VARCHAR(100),
  shipping_postal_code VARCHAR(20),
  shipping_country VARCHAR(100) DEFAULT 'US',
  shipping_phone VARCHAR(20),
  notes TEXT,
  expires_at TIMESTAMPTZ(6) NOT NULL DEFAULT (CURRENT_TIMESTAMP + INTERVAL '1 hour'),
  created_at TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_checkout_sessions_user_id ON checkout_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_checkout_sessions_design_set_id ON checkout_sessions(design_set_id);
CREATE INDEX IF NOT EXISTS idx_checkout_sessions_expires_at ON checkout_sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_checkout_sessions_user_design ON checkout_sessions(user_id, design_set_id);

-- Add comments
COMMENT ON TABLE checkout_sessions IS 'Checkout sessions for physical product orders. Tracks multi-step checkout process.';
COMMENT ON COLUMN checkout_sessions.step IS 'Current checkout step: information, review, confirmation';
COMMENT ON COLUMN checkout_sessions.expires_at IS 'Session expiration timestamp (default: 1 hour from creation)';

