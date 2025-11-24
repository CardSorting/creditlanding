/**
 * Purchase Service
 * 
 * Modern service that directly uses MarketplaceTransactionCoordinator.
 * All transaction logic is centralized in the coordinator.
 * 
 * This service provides a clean API surface for purchase operations.
 */

import { MarketplaceTransactionCoordinator } from './transactionCoordinator';
import type { PurchaseTransactionResult } from './transactionCoordinator';

/**
 * Purchase Service
 * 
 * Provides purchase operations using the centralized transaction coordinator.
 * All business logic is handled by MarketplaceTransactionCoordinator.
 */
export class PurchaseService {
  /**
   * Execute complete purchase flow
   * Uses centralized MarketplaceTransactionCoordinator
   */
  static async executePurchase(
    listingId: string,
    buyerId: string,
    idempotencyKey?: string
  ): Promise<PurchaseTransactionResult> {
    return MarketplaceTransactionCoordinator.executePurchase(
      listingId,
      buyerId,
      idempotencyKey
    );
  }
}

