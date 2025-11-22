-- Create avatar_listings table
CREATE TABLE IF NOT EXISTS avatar_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  avatar_id UUID NOT NULL REFERENCES avatar_forge_requests(id) ON DELETE CASCADE,
  seller_id VARCHAR(255) NOT NULL,
  seller_handle VARCHAR(255),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  price_credits INTEGER NOT NULL CHECK (price_credits > 0),
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'sold', 'cancelled')),
  total_sales INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create avatar_purchases table
CREATE TABLE IF NOT EXISTS avatar_purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES avatar_listings(id) ON DELETE CASCADE,
  avatar_id UUID NOT NULL REFERENCES avatar_forge_requests(id) ON DELETE CASCADE,
  buyer_id VARCHAR(255) NOT NULL,
  seller_id VARCHAR(255) NOT NULL,
  credits_spent INTEGER NOT NULL CHECK (credits_spent > 0),
  idempotency_key TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_avatar_listings_status ON avatar_listings(status);
CREATE INDEX IF NOT EXISTS idx_avatar_listings_seller ON avatar_listings(seller_id);
CREATE INDEX IF NOT EXISTS idx_avatar_listings_avatar ON avatar_listings(avatar_id);
CREATE INDEX IF NOT EXISTS idx_avatar_listings_price ON avatar_listings(price_credits);
CREATE INDEX IF NOT EXISTS idx_avatar_listings_created ON avatar_listings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_avatar_listings_sales ON avatar_listings(total_sales DESC);

-- Composite index for active listings by seller
CREATE INDEX IF NOT EXISTS idx_avatar_listings_seller_active ON avatar_listings(seller_id, status) WHERE status = 'active';

-- Indexes for avatar_purchases
CREATE INDEX IF NOT EXISTS idx_avatar_purchases_buyer ON avatar_purchases(buyer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_avatar_purchases_seller ON avatar_purchases(seller_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_avatar_purchases_listing ON avatar_purchases(listing_id);
CREATE INDEX IF NOT EXISTS idx_avatar_purchases_avatar ON avatar_purchases(avatar_id);

-- Unique constraint for idempotency
CREATE UNIQUE INDEX IF NOT EXISTS ux_avatar_purchases_idempotency ON avatar_purchases(buyer_id, idempotency_key) WHERE idempotency_key IS NOT NULL;

-- Prevent duplicate active listings for the same avatar
CREATE UNIQUE INDEX IF NOT EXISTS ux_avatar_listings_active ON avatar_listings(avatar_id, seller_id) WHERE status = 'active';

