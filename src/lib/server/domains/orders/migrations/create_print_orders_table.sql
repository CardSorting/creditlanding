-- Create print_orders table for managing decal print orders
-- Users can order decals from their gallery sets

CREATE TABLE IF NOT EXISTS print_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(255) NOT NULL,
  design_set_id UUID NOT NULL,
  
  -- Order details
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
  
  -- Shipping information
  shipping_name VARCHAR(255) NOT NULL,
  shipping_email VARCHAR(255) NOT NULL,
  shipping_address_line1 VARCHAR(255) NOT NULL,
  shipping_address_line2 VARCHAR(255),
  shipping_city VARCHAR(100) NOT NULL,
  shipping_state VARCHAR(100) NOT NULL,
  shipping_postal_code VARCHAR(20) NOT NULL,
  shipping_country VARCHAR(100) NOT NULL DEFAULT 'US',
  shipping_phone VARCHAR(20),
  
  -- Order metadata
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0 AND quantity <= 10),
  variant_type VARCHAR(10) CHECK (variant_type IN ('alpha', 'beta', 'both')),
  notes TEXT,
  
  -- Admin tracking
  admin_notes TEXT,
  tracking_number VARCHAR(100),
  shipped_at TIMESTAMP WITH TIME ZONE,
  delivered_at TIMESTAMP WITH TIME ZONE,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  cancelled_at TIMESTAMP WITH TIME ZONE
);

-- Indexes for efficient queries
CREATE INDEX IF NOT EXISTS idx_print_orders_user_id ON print_orders(user_id);
CREATE INDEX IF NOT EXISTS idx_print_orders_design_set_id ON print_orders(design_set_id);
CREATE INDEX IF NOT EXISTS idx_print_orders_status ON print_orders(status);
CREATE INDEX IF NOT EXISTS idx_print_orders_created_at ON print_orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_print_orders_user_status ON print_orders(user_id, status);
CREATE INDEX IF NOT EXISTS idx_print_orders_status_created ON print_orders(status, created_at DESC);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_print_orders_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at
CREATE TRIGGER trigger_update_print_orders_updated_at
  BEFORE UPDATE ON print_orders
  FOR EACH ROW
  EXECUTE FUNCTION update_print_orders_updated_at();

-- Add comment to table
COMMENT ON TABLE print_orders IS 'Stores print orders for decals from user gallery sets';
COMMENT ON COLUMN print_orders.status IS 'Order status: pending, processing, shipped, delivered, cancelled';
COMMENT ON COLUMN print_orders.variant_type IS 'Which variant(s) to print: alpha, beta, or both';
COMMENT ON COLUMN print_orders.quantity IS 'Number of decals ordered (1-10 per order)';

