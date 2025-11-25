/**
 * Message Queue Service
 * 
 * In-memory message queue for async processing of marketplace operations.
 * Provides reliable message delivery, retries, and dead letter queue.
 */

import { QueueManager } from '../../../shared/utils/queue';
import { BaseJobProcessor, JobExecutionContext } from '../../../shared/utils/queue/jobs/BaseJobProcessor';
import { JobPriority, QueueStats } from '../../../shared/utils/queue/types';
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
 * Message payload types
 */
export interface PurchaseNotificationPayload {
  purchaseId: string;
  buyerId: string;
  sellerId: string;
  amount: number;
}

export interface ListingIndexUpdatePayload {
  listingId: string;
}

export interface AnalyticsEventPayload {
  event: string;
  data: unknown;
}

export interface CacheInvalidationPayload {
  pattern: string;
}

export interface EmailNotificationPayload {
  to: string;
  subject: string;
  template: string;
  data: unknown;
}

/**
 * Message payload union type
 */
export type MarketplaceMessagePayload =
  | PurchaseNotificationPayload
  | ListingIndexUpdatePayload
  | AnalyticsEventPayload
  | CacheInvalidationPayload
  | EmailNotificationPayload;

/**
 * Message payload
 */
export interface MarketplaceMessage<T extends MarketplaceMessagePayload = MarketplaceMessagePayload> {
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
    // Register processors for each message type using BaseJobProcessor
    this.queue.process('purchase-notification', new (class extends BaseJobProcessor<MarketplaceMessage> {
      protected getJobName(): string { return 'purchase-notification'; }
      protected getJobMetadata(): Record<string, unknown> { return {}; }
      protected getResultMetadata(): Record<string, unknown> { return {}; }
      protected async executeJob(context: JobExecutionContext<MarketplaceMessage>): Promise<void> {
        await MarketplaceMessageQueue.handlePurchaseNotification(context.job.data);
      }
    })(), []);

    this.queue.process('listing-index-update', new (class extends BaseJobProcessor<MarketplaceMessage> {
      protected getJobName(): string { return 'listing-index-update'; }
      protected getJobMetadata(): Record<string, unknown> { return {}; }
      protected getResultMetadata(): Record<string, unknown> { return {}; }
      protected async executeJob(context: JobExecutionContext<MarketplaceMessage>): Promise<void> {
        await MarketplaceMessageQueue.handleListingIndexUpdate(context.job.data);
      }
    })(), []);

    this.queue.process('analytics-event', new (class extends BaseJobProcessor<MarketplaceMessage> {
      protected getJobName(): string { return 'analytics-event'; }
      protected getJobMetadata(): Record<string, unknown> { return {}; }
      protected getResultMetadata(): Record<string, unknown> { return {}; }
      protected async executeJob(context: JobExecutionContext<MarketplaceMessage>): Promise<void> {
        await MarketplaceMessageQueue.handleAnalyticsEvent(context.job.data);
      }
    })(), []);

    this.queue.process('cache-invalidation', new (class extends BaseJobProcessor<MarketplaceMessage> {
      protected getJobName(): string { return 'cache-invalidation'; }
      protected getJobMetadata(): Record<string, unknown> { return {}; }
      protected getResultMetadata(): Record<string, unknown> { return {}; }
      protected async executeJob(context: JobExecutionContext<MarketplaceMessage>): Promise<void> {
        await MarketplaceMessageQueue.handleCacheInvalidation(context.job.data);
      }
    })(), []);

    this.queue.process('email-notification', new (class extends BaseJobProcessor<MarketplaceMessage> {
      protected getJobName(): string { return 'email-notification'; }
      protected getJobMetadata(): Record<string, unknown> { return {}; }
      protected getResultMetadata(): Record<string, unknown> { return {}; }
      protected async executeJob(context: JobExecutionContext<MarketplaceMessage>): Promise<void> {
        await MarketplaceMessageQueue.handleEmailNotification(context.job.data);
      }
    })(), []);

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
      priority: JobPriority.HIGH,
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
      priority: JobPriority.CRITICAL,
      maxAttempts: 5,
    });
  }

  /**
   * Publish analytics event
   */
  static async publishAnalyticsEvent(
    event: string,
    data: unknown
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
      priority: JobPriority.LOW,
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
      priority: JobPriority.HIGH,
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
    data: unknown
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
      priority: JobPriority.NORMAL,
      maxAttempts: 3,
    });
  }

  /**
   * Handle purchase notification
   */
  static async handlePurchaseNotification(
    message: MarketplaceMessage
  ): Promise<void> {
    const payload = message.payload as PurchaseNotificationPayload;
    const { purchaseId, buyerId, sellerId, amount } = payload;
    
    logger.info('Processing purchase notification', {
      purchaseId,
      buyerId,
      sellerId,
    });

    try {
      // Publish event for notification system
      const { emitDomainEvent, DomainEventType } = await import('../../../shared/events/event-emitter');
      emitDomainEvent(DomainEventType.LISTING_PURCHASED, {
        purchaseId,
        buyerId,
        sellerId,
        amount,
        timestamp: new Date(),
      }, buyerId);

      // Track analytics
      const { AnalyticsService } = await import('./analyticsService');
      await AnalyticsService.trackPurchase(
        purchaseId,
        message.metadata?.listingId || '',
        buyerId,
        sellerId,
        amount
      );
    } catch (error) {
      logger.error('Failed to process purchase notification', {
        purchaseId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Handle listing index update
   */
  static async handleListingIndexUpdate(
    message: MarketplaceMessage
  ): Promise<void> {
    const payload = message.payload as ListingIndexUpdatePayload;
    const { listingId } = payload;
    
    logger.info('Processing listing index update', { listingId });

    try {
      // Update search autocomplete index
      const { SearchAutocompleteService } = await import('./searchAutocompleteService');
      const { ListingQueryService } = await import('./listingQueryService');
      
      const listing = await ListingQueryService.getListingById(listingId);
      if (listing) {
        await SearchAutocompleteService.buildIndex([listing]);
      }

      // Invalidate cache
      const { ListingCacheManager } = await import('../cache/listingCacheManager');
      await ListingCacheManager.invalidateListing(listingId);
    } catch (error) {
      logger.error('Failed to process listing index update', {
        listingId,
        error: error instanceof Error ? error.message : String(error),
      });
      // Don't throw - index update is not critical
    }
  }

  /**
   * Handle analytics event
   */
  static async handleAnalyticsEvent(
    message: MarketplaceMessage
  ): Promise<void> {
    const payload = message.payload as AnalyticsEventPayload;
    const { event, data } = payload;
    
    logger.debug('Processing analytics event', { event });

    try {
      const { AnalyticsService } = await import('./analyticsService');
      await AnalyticsService.trackEvent(
        event,
        data as Record<string, unknown> | undefined,
        message.metadata?.userId
      );
    } catch (error) {
      logger.error('Failed to process analytics event', {
        event,
        error: error instanceof Error ? error.message : String(error),
      });
      // Don't throw - analytics is not critical
    }
  }

  /**
   * Handle cache invalidation
   */
  static async handleCacheInvalidation(
    message: MarketplaceMessage
  ): Promise<void> {
    const payload = message.payload as CacheInvalidationPayload;
    const { pattern } = payload;
    
    logger.debug('Processing cache invalidation', { pattern });

    try {
      const { ListingCacheManager } = await import('../cache/listingCacheManager');
      
      if (pattern === 'all' || pattern === '*') {
        await ListingCacheManager.invalidateAllQueries();
      } else if (pattern.startsWith('listing:')) {
        const listingId = pattern.replace('listing:', '');
        await ListingCacheManager.invalidateListing(listingId);
      } else if (pattern.startsWith('seller:')) {
        // Invalidate all queries - seller-specific invalidation would require pattern matching
        await ListingCacheManager.invalidateAllQueries();
      } else {
        // Try to parse as listing ID
        await ListingCacheManager.invalidateListing(pattern);
      }
    } catch (error) {
      logger.error('Failed to process cache invalidation', {
        pattern,
        error: error instanceof Error ? error.message : String(error),
      });
      // Don't throw - cache invalidation failure is not critical
    }
  }

  /**
   * Handle email notification
   */
  static async handleEmailNotification(
    message: MarketplaceMessage
  ): Promise<void> {
    const payload = message.payload as EmailNotificationPayload;
    const { to, subject, template, data } = payload;
    
    logger.info('Processing email notification', { to, subject });

    try {
      // Publish event for email service
      // Note: Event emitter imported but not used yet - will be integrated when email service is implemented
      await import('../../../shared/events/event-emitter');
      
      // Use a generic notification event (you may need to add this to DomainEventType)
      // For now, log it and let the event system handle it
      logger.info('Email notification queued', {
        to,
        subject,
        template,
        hasData: !!data,
      });

      // In a real implementation, you would integrate with an email service here
      // For example: await emailService.send({ to, subject, template, data });
    } catch (error) {
      logger.error('Failed to process email notification', {
        to,
        subject,
        error: error instanceof Error ? error.message : String(error),
      });
      // Don't throw - email failure should not break the flow
    }
  }

  /**
   * Get queue statistics
   */
  static getStats(): QueueStats {
    return this.queue.getStats();
  }
}

// Initialize on module load
MarketplaceMessageQueue.initialize();

