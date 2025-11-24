/**
 * Transaction Builder
 * 
 * Builder pattern for constructing complex marketplace transactions.
 * Provides a fluent API for building transaction operations with clear intent.
 * 
 * Usage:
 * ```typescript
 * const result = await TransactionBuilder
 *   .create()
 *   .forPurchase(listingId, buyerId)
 *   .withIdempotency(idempotencyKey)
 *   .execute();
 * ```
 */

import { BadRequestError } from '../../../shared/errors';
import { MarketplaceTransactionCoordinator } from './transactionCoordinator';
import type { PurchaseTransactionResult } from './transactionCoordinator';

// ============================================
// Builder Types
// ============================================

export interface PurchaseBuilder {
  withIdempotency(key: string): PurchaseBuilder;
  execute(): Promise<PurchaseTransactionResult>;
}

// ============================================
// Transaction Builder
// ============================================

/**
 * Transaction Builder
 * 
 * Fluent API for building and executing marketplace transactions.
 * Reduces boilerplate and improves code clarity.
 */
export class TransactionBuilder {
  private listingId?: string;
  private buyerId?: string;
  private idempotencyKey?: string;

  /**
   * Create a new transaction builder
   */
  static create(): TransactionBuilder {
    return new TransactionBuilder();
  }

  /**
   * Configure builder for a purchase transaction
   */
  forPurchase(listingId: string, buyerId: string): PurchaseBuilder {
    this.listingId = listingId;
    this.buyerId = buyerId;
    return this as PurchaseBuilder;
  }

  /**
   * Add idempotency key to the transaction
   */
  withIdempotency(key: string): PurchaseBuilder {
    this.idempotencyKey = key;
    return this as PurchaseBuilder;
  }

  /**
   * Execute the purchase transaction
   */
  async execute(): Promise<PurchaseTransactionResult> {
    if (!this.listingId || !this.buyerId) {
      throw new BadRequestError('Listing ID and buyer ID are required');
    }

    return MarketplaceTransactionCoordinator.executePurchase(
      this.listingId,
      this.buyerId,
      this.idempotencyKey
    );
  }
}

