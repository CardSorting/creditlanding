/**
 * Marketplace Event Consumers
 * 
 * Handles marketplace domain events for various side effects:
 * - Search index updates
 * - Cache invalidation
 * - Analytics tracking
 * - Notifications
 */

import { registerEventHandler, DomainEventType } from '../../../shared/events/event-handlers';
import logger from '../../../shared/utils/logger';
import { ListingCacheManager } from '../cache/listingCacheManager';
import { SearchQueryTrackingService } from '../services/searchQueryTrackingService';

/**
 * Initialize marketplace event consumers
 */
export function initializeMarketplaceEventConsumers(): void {
  // Listing created - update search index and cache
  registerEventHandler(
    DomainEventType.LISTING_CREATED,
    async (event) => {
      const { listingId } = event.payload as any;
      
      try {
        // Invalidate cache for new listing
        await ListingCacheManager.invalidateListing(listingId);
        
        // Invalidate query caches
        await ListingCacheManager.invalidateAllQueries();
        
        logger.debug('Listing created event handled', { listingId });
      } catch (error) {
        logger.error('Failed to handle listing created event', {
          listingId,
          error: error instanceof Error ? error.message : String(error),
        });
      }
    },
    {
      async: true,
      priority: 10,
      retries: 3,
    }
  );

  // Listing updated - invalidate cache
  registerEventHandler(
    DomainEventType.LISTING_UPDATED,
    async (event) => {
      const { listingId } = event.payload as any;
      
      try {
        await ListingCacheManager.invalidateListing(listingId);
        await ListingCacheManager.invalidateQuery({ sellerId: (event.payload as any).sellerId });
        
        logger.debug('Listing updated event handled', { listingId });
      } catch (error) {
        logger.error('Failed to handle listing updated event', {
          listingId,
          error: error instanceof Error ? error.message : String(error),
        });
      }
    },
    {
      async: true,
      priority: 10,
      retries: 3,
    }
  );

  // Purchase completed - update analytics and cache
  registerEventHandler(
    DomainEventType.LISTING_PURCHASED,
    async (event) => {
      const payload = event.payload as any;
      const { purchaseId, listingId, buyerId, sellerId, amount } = payload;
      
      try {
        // Invalidate listing cache
        await ListingCacheManager.invalidateListing(listingId);
        
        // Track purchase analytics
        await SearchQueryTrackingService.trackPurchase({
          listingId,
          buyerId,
          sellerId,
          amount,
        });
        
        logger.debug('Purchase completed event handled', {
          purchaseId,
          listingId,
        });
      } catch (error) {
        logger.error('Failed to handle purchase completed event', {
          purchaseId,
          error: error instanceof Error ? error.message : String(error),
        });
      }
    },
    {
      async: true,
      priority: 5,
      retries: 3,
    }
  );

  logger.info('Marketplace event consumers initialized');
}

