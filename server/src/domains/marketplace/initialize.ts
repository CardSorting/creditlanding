/**
 * Marketplace Domain Initialization
 * 
 * Initializes all marketplace services, event consumers, and integrations.
 * Call this during application startup.
 */

import logger from '../../shared/utils/logger';
import { initializeMarketplaceEventConsumers } from './events/marketplaceEventConsumers';
import { AdvancedRateLimiter } from './services/rateLimiter';
import { MarketplaceMessageQueue } from './services/messageQueue';
import { SearchAutocompleteService } from './services/searchAutocompleteService';

/**
 * Initialize marketplace domain
 */
export async function initializeMarketplace(): Promise<void> {
  try {
    logger.info('Initializing marketplace domain...');

    // Initialize event consumers
    initializeMarketplaceEventConsumers();
    logger.info('✓ Marketplace event consumers initialized');

    // Initialize rate limiter
    AdvancedRateLimiter.initialize();
    logger.info('✓ Advanced rate limiter initialized');

    // Initialize message queue
    MarketplaceMessageQueue.initialize();
    logger.info('✓ Marketplace message queue initialized');

    // Initialize search autocomplete (build index from existing listings)
    // This would typically be done asynchronously or on-demand
    // await SearchAutocompleteService.buildIndex(await getInitialListings());
    logger.info('✓ Search autocomplete service ready');

    logger.info('Marketplace domain initialization complete');
  } catch (error) {
    logger.error('Failed to initialize marketplace domain', {
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
}

