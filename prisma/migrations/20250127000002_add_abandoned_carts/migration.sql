-- Migration: Add Abandoned Carts Table
-- Date: 2025-01-27
-- Purpose: Add abandoned_carts table that exists in Prisma schema but missing from migrations
-- Note: This table is currently created via service initialization code

-- Create abandoned_carts table
CREATE TABLE IF NOT EXISTS abandoned_carts (
  checkout_session_id UUID PRIMARY KEY REFERENCES checkout_sessions(id) ON DELETE CASCADE,
  user_id VARCHAR(255) NOT NULL,
  design_set_id UUID NOT NULL,
  abandoned_at TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_activity_at TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  recovery_email_sent BOOLEAN NOT NULL DEFAULT false,
  recovery_email_sent_at TIMESTAMPTZ(6),
  recovered BOOLEAN NOT NULL DEFAULT false,
  recovered_at TIMESTAMPTZ(6),
  created_at TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_abandoned_carts_user_id ON abandoned_carts(user_id);
CREATE INDEX IF NOT EXISTS idx_abandoned_carts_recovered ON abandoned_carts(recovered);
CREATE INDEX IF NOT EXISTS idx_abandoned_carts_abandoned_at ON abandoned_carts(abandoned_at DESC);

-- Add comments
COMMENT ON TABLE abandoned_carts IS 'Abandoned cart tracking for checkout sessions. Helps identify and recover incomplete checkout processes.';
COMMENT ON COLUMN abandoned_carts.recovered IS 'Whether cart was recovered (converted to order)';
COMMENT ON COLUMN abandoned_carts.recovery_email_sent IS 'Whether recovery email was sent';

