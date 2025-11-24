/**
 * Message Queue Service
 * 
 * In-memory message queue for async processing of marketplace operations.
 * Provides reliable message delivery, retries, and dead letter queue.
 */

import { QueueManager } from '../../../shared/utils/queue';
import logger from '../../../shared/utils/logger';

/**
 * Message types
 */
export enum MarketplaceMessageType {
  PURCHASE_NOTIFICATION = 'purchase.notification',
  LISTING_INDEX_UPDATE = 'listing.index.update',
  ANALYTICS_EVENT = 'analytics.event',
  CACHE_INVALIDATION = 'cache.invalidation',
  EMAIL_NOTIFICATION = 'email.notification',
}

/**
 * Message payload
 */
export interface MarketplaceMessage<T = any> {
  type: MarketplaceMessageType;
  payload: T;
  metadata?: {
    userId?: string;
    listingId?: string;
    timestamp?: Date;
    retryCount?: number;
  };
}

/**
 * Message Queue Service
 * Wrapper around in-memory queue for marketplace-specific operations
 */
export class MarketplaceMessageQueue {
  private static queue = QueueManager.getQueue<MarketplaceMessage>('marketplace-messages', {
    concurrency: 10,
    maxAttempts: 3,
    retryDelay: 1000,
    retryBackoff: true,
  });

  /**
   * Initialize message queue processors
   */
  static initialize(): void {
    // Register processors for each message type
    this.queue.process('purchase-notification', async (job) => {
      await this.handlePurchaseNotification(job.data);
    });

    this.queue.process('listing-index-update', async (job) => {
      await this.handleListingIndexUpdate(job.data);
    });

    this.queue.process('analytics-event', async (job) => {
      await this.handleAnalyticsEvent(job.data);
    });

    this.queue.process('cache-invalidation', async (job) => {
      await this.handleCacheInvalidation(job.data);
    });

    this.queue.process('email-notification', async (job) => {
      await this.handleEmailNotification(job.data);
    });

    logger.info('Marketplace message queue initialized');
  }

  /**
   * Publish purchase notification message
   */
  static async publishPurchaseNotification(
    purchaseId: string,
    buyerId: string,
    sellerId: string,
    amount: number
  ): Promise<void> {
    await this.queue.add('purchase-notification', {
      type: MarketplaceMessageType.PURCHASE_NOTIFICATION,
      payload: {
        purchaseId,
        buyerId,
        sellerId,
        amount,
      },
      metadata: {
        userId: buyerId,
        timestamp: new Date(),
      },
    }, {
      priority: 5,
      maxAttempts: 3,
    });
  }

  /**
   * Publish listing index update message
   */
  static async publishListingIndexUpdate(listingId: string): Promise<void> {
    await this.queue.add('listing-index-update', {
      type: MarketplaceMessageType.LISTING_INDEX_UPDATE,
      payload: {
        listingId,
      },
      metadata: {
        listingId,
        timestamp: new Date(),
      },
    }, {
      priority: 10,
      maxAttempts: 5,
    });
  }

  /**
   * Publish analytics event
   */
  static async publishAnalyticsEvent(
    event: string,
    data: any
  ): Promise<void> {
    await this.queue.add('analytics-event', {
      type: MarketplaceMessageType.ANALYTICS_EVENT,
      payload: {
        event,
        data,
      },
      metadata: {
        timestamp: new Date(),
      },
    }, {
      priority: 1,
      maxAttempts: 2,
    });
  }

  /**
   * Publish cache invalidation message
   */
  static async publishCacheInvalidation(
    pattern: string
  ): Promise<void> {
    await this.queue.add('cache-invalidation', {
      type: MarketplaceMessageType.CACHE_INVALIDATION,
      payload: {
        pattern,
      },
      metadata: {
        timestamp: new Date(),
      },
    }, {
      priority: 8,
      maxAttempts: 3,
    });
  }

  /**
   * Publish email notification
   */
  static async publishEmailNotification(
    to: string,
    subject: string,
    template: string,
    data: any
  ): Promise<void> {
    await this.queue.add('email-notification', {
      type: MarketplaceMessageType.EMAIL_NOTIFICATION,
      payload: {
        to,
        subject,
        template,
        data,
      },
      metadata: {
        timestamp: new Date(),
      },
    }, {
      priority: 3,
      maxAttempts: 3,
    });
  }

  /**
   * Handle purchase notification
   */
  private static async handlePurchaseNotification(
    message: MarketplaceMessage
  ): Promise<void> {
    const { purchaseId, buyerId, sellerId, amount } = message.payload;
    
    logger.info('Processing purchase notification', {
      purchaseId,
      buyerId,
      sellerId,
    });

    // TODO: Send notifications to buyer and seller
    // This would integrate with notification service
  }

  /**
   * Handle listing index update
   */
  private static async handleListingIndexUpdate(
    message: MarketplaceMessage
  ): Promise<void> {
    const { listingId } = message.payload;
    
    logger.info('Processing listing index update', { listingId });

    // TODO: Update search index
    // This would integrate with search service
  }

  /**
   * Handle analytics event
   */
  private static async handleAnalyticsEvent(
    message: MarketplaceMessage
  ): Promise<void> {
    const { event, data } = message.payload;
    
    logger.debug('Processing analytics event', { event });

    // TODO: Record analytics event
    // This would integrate with analytics service
  }

  /**
   * Handle cache invalidation
   */
  private static async handleCacheInvalidation(
    message: MarketplaceMessage
  ): Promise<void> {
    const { pattern } = message.payload;
    
    logger.debug('Processing cache invalidation', { pattern });

    // TODO: Invalidate cache by pattern
    // This would integrate with cache service
  }

  /**
   * Handle email notification
   */
  private static async handleEmailNotification(
    message: MarketplaceMessage
  ): Promise<void> {
    const { to, subject, template, data } = message.payload;
    
    logger.info('Processing email notification', { to, subject });

    // TODO: Send email
    // This would integrate with email service
  }

  /**
   * Get queue statistics
   */
  static getStats(): any {
    return this.queue.getStats();
  }
}

// Initialize on module load
MarketplaceMessageQueue.initialize();

