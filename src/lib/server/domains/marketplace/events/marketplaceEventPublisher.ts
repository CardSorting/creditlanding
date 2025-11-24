/**
 * Marketplace Event Publisher
 * 
 * Publishes marketplace domain events to the event bus.
 * Follows event-driven architecture patterns.
 */

import { emitDomainEvent, DomainEventType } from '../../../shared/events/event-emitter';
import logger from '../../../shared/utils/logger';
import type { MarketplaceListingWithDesigns } from '../types';
import type { PurchaseTransactionResult } from '../services/transactionCoordinator';

/**
 * Marketplace Event Publisher
 * Centralized event publishing for marketplace operations
 */
export class MarketplaceEventPublisher {
  /**
   * Publish listing created event
   */
  static publishListingCreated(
    listing: MarketplaceListingWithDesigns,
    sellerId: string
  ): void {
    emitDomainEvent(DomainEventType.LISTING_CREATED, {
      listingId: listing.id,
      designSetId: listing.design_set_id,
      sellerId,
      title: listing.title,
      priceCredits: listing.price_credits,
      stockLimit: listing.stock_limit,
      isDrop: listing.is_drop || false,
      timestamp: new Date(),
    }, sellerId);

    logger.info('Marketplace event published: listing.created', {
      listingId: listing.id,
      sellerId,
    });
  }

  /**
   * Publish listing updated event
   */
  static publishListingUpdated(
    listing: MarketplaceListingWithDesigns,
    updates: Partial<MarketplaceListingWithDesigns>
  ): void {
    emitDomainEvent(DomainEventType.LISTING_UPDATED, {
      listingId: listing.id,
      sellerId: listing.seller_id,
      updates,
      timestamp: new Date(),
    }, listing.seller_id);

    logger.info('Marketplace event published: listing.updated', {
      listingId: listing.id,
    });
  }

  /**
   * Publish purchase completed event
   */
  static publishPurchaseCompleted(
    purchase: PurchaseTransactionResult,
    buyerId: string
  ): void {
    emitDomainEvent(DomainEventType.LISTING_PURCHASED, {
      purchaseId: purchase.purchase.id,
      listingId: purchase.purchase.listing_id,
      designSetId: purchase.purchase.design_set_id,
      buyerId,
      sellerId: purchase.sellerWallet.user_id,
      amount: purchase.purchase.credits_spent,
      buyerTransactionId: purchase.buyerTransaction.id,
      sellerTransactionId: purchase.sellerTransaction.id,
      timestamp: new Date(),
    }, buyerId);

    logger.info('Marketplace event published: purchase.completed', {
      purchaseId: purchase.purchase.id,
      buyerId,
      sellerId: purchase.sellerWallet.user_id,
      amount: purchase.purchase.credits_spent,
    });
  }

  /**
   * Publish listing status changed event
   */
  static publishListingStatusChanged(
    listingId: string,
    oldStatus: string,
    newStatus: string,
    sellerId: string
  ): void {
    emitDomainEvent(DomainEventType.LISTING_UPDATED, {
      listingId,
      sellerId,
      statusChange: {
        oldStatus,
        newStatus,
      },
      timestamp: new Date(),
    }, sellerId);

    logger.info('Marketplace event published: listing.status.changed', {
      listingId,
      oldStatus,
      newStatus,
    });
  }

  /**
   * Publish stock depleted event
   */
  static publishStockDepleted(
    listingId: string,
    sellerId: string
  ): void {
    emitDomainEvent(DomainEventType.LISTING_UPDATED, {
      listingId,
      sellerId,
      event: 'stock_depleted',
      timestamp: new Date(),
    }, sellerId);

    logger.info('Marketplace event published: stock.depleted', {
      listingId,
    });
  }
}

