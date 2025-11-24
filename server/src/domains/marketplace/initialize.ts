/**
 * Marketplace Domain Initialization
 * 
 * Initializes all marketplace services, event consumers, and integrations.
 * Call this during application startup.
 * 
 * Note: Database table initialization is handled separately via initializeMarketplaceTables()
 * in database/initializeTables.ts
 */

import logger from '../../shared/utils/logger';
import { initializeMarketplaceEventConsumers } from './events/marketplaceEventConsumers';
import { ModernMarketplace } from './modern';

/**
 * Initialize marketplace domain
 */
export async function initializeMarketplace(): Promise<void> {
  try {
    logger.info('Initializing marketplace domain...');

    // Initialize event consumers
    initializeMarketplaceEventConsumers();
    logger.info('✓ Marketplace event consumers initialized');

    // Initialize rate limiter (modern service)
    ModernMarketplace.rateLimiter.initialize();
    logger.info('✓ Advanced rate limiter initialized');

    // Initialize message queue (modern service)
    ModernMarketplace.messageQueue.initialize();
    logger.info('✓ Marketplace message queue initialized');

    // Initialize search autocomplete (build index from existing listings)
    // Build index asynchronously to avoid blocking startup
    ModernMarketplace.autocomplete.buildIndexFromDatabase().catch((error) => {
      logger.warn('Failed to build search autocomplete index on startup', {
        error: error instanceof Error ? error.message : String(error),
      });
      // Non-critical, will build on first use
    });
    logger.info('✓ Search autocomplete service initialized (index building in background)');

    logger.info('Marketplace domain initialization complete');
  } catch (error) {
    logger.error('Failed to initialize marketplace domain', {
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
}

