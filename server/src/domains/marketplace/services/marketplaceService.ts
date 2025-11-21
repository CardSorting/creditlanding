import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import logger from '../../../shared/utils/logger';

// Re-export types for backward compatibility
export type {
  ListingStatus,
  MarketplaceListing,
  MarketplaceListingWithDesigns,
  CreditWallet,
  CreditTransaction,
  MarketplacePurchase,
  WalletSummary,
} from '../types';

/**
 * Marketplace Service
 * 
 * This service is now minimal and only handles table initialization.
 * All business logic has been moved to specialized services:
 * - `ListingService` for listing operations
 * - `ListingQueryService` for querying listings
 * - `PurchaseService` for purchases
 * - `WalletService` for wallet operations
 * - `CreditService` for credit operations
 */
export class MarketplaceService {
  /**
   * Create tables for marketplace + wallet flows.
   * This method is still used for initialization and should remain.
   */
  static async initializeTables(): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      logger.warn('Database pool not available, skipping table initialization');
      return;
    }

    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS credit_wallets (
          user_id VARCHAR(255) PRIMARY KEY,
          balance INTEGER NOT NULL DEFAULT 0 CHECK (balance >= 0),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS credit_transactions (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id VARCHAR(255) NOT NULL,
          amount INTEGER NOT NULL CHECK (amount != 0),
          type VARCHAR(50) NOT NULL,
          description TEXT,
          related_listing_id UUID,
          counterparty_id VARCHAR(255),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS marketplace_listings (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          design_set_id UUID NOT NULL,
          seller_id VARCHAR(255) NOT NULL,
          seller_handle VARCHAR(100),
          title VARCHAR(255) NOT NULL,
          description TEXT,
          price_credits INTEGER NOT NULL CHECK (price_credits > 0),
          status VARCHAR(50) NOT NULL DEFAULT 'active',
          total_sales INTEGER NOT NULL DEFAULT 0,
          stock_limit INTEGER CHECK (stock_limit > 0),
          stock_available INTEGER CHECK (stock_available >= 0),
          is_drop BOOLEAN DEFAULT false,
          drop_start_time TIMESTAMP WITH TIME ZONE,
          drop_end_time TIMESTAMP WITH TIME ZONE,
          drop_status VARCHAR(50),
          drop_teaser TEXT,
          drop_collection_name VARCHAR(255),
          drop_rarity VARCHAR(50),
          drop_traits JSONB,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS design_set_purchases (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          listing_id UUID NOT NULL REFERENCES marketplace_listings(id) ON DELETE CASCADE,
          design_set_id UUID NOT NULL,
          buyer_id VARCHAR(255) NOT NULL,
          seller_id VARCHAR(255) NOT NULL,
          credits_spent INTEGER NOT NULL CHECK (credits_spent > 0),
          idempotency_key TEXT,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_marketplace_status ON marketplace_listings(status);
        CREATE INDEX IF NOT EXISTS idx_marketplace_seller ON marketplace_listings(seller_id);
        CREATE INDEX IF NOT EXISTS idx_credit_tx_user ON credit_transactions(user_id, created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_design_purchases_buyer ON design_set_purchases(buyer_id, created_at DESC);
        CREATE UNIQUE INDEX IF NOT EXISTS ux_design_purchases_unique ON design_set_purchases(listing_id, buyer_id);
        CREATE UNIQUE INDEX IF NOT EXISTS ux_active_listing_once ON marketplace_listings(design_set_id, seller_id) WHERE status = 'active';
        CREATE UNIQUE INDEX IF NOT EXISTS ux_purchases_idempotency ON design_set_purchases(buyer_id, idempotency_key) WHERE idempotency_key IS NOT NULL;
      `);

      logger.info('Marketplace tables initialized');
    } catch (error: any) {
      logger.error('Failed to initialize marketplace tables', {
        error: error?.message,
      });
    }
  }
}
