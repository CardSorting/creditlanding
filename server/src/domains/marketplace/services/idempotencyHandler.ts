/**
 * Idempotency Handler
 * 
 * Centralized idempotency handling for transactions.
 * Provides consistent idempotency checking and result retrieval.
 * Uses centralized state manager for single source of truth.
 */

import { PoolClient } from 'pg';
import { InternalServerError } from '../../../shared/errors';
import { fetchListingWithLock } from './transactionHelpers';
import { TransactionStateManager, type TransactionState } from './transactionState';
import { fetchPurchaseByIdempotencyKey } from './transactionHelpers';
import type { PurchaseTransactionResult } from './transactionCoordinator';

// ============================================
// Idempotency Handler
// ============================================

export interface IdempotencyCheckResult {
  isIdempotent: boolean;
  existingResult?: TransactionState;
}

/**
 * Check idempotency and return existing result if found
 * Uses centralized state manager for consistent state construction
 */
export async function handleIdempotency(
  client: PoolClient,
  listingId: string,
  buyerId: string,
  idempotencyKey?: string
): Promise<IdempotencyCheckResult> {
  if (!idempotencyKey) {
    return { isIdempotent: false };
  }

  const existingPurchase = await fetchPurchaseByIdempotencyKey(
    client,
    buyerId,
    idempotencyKey
  );

  if (!existingPurchase) {
    return { isIdempotent: false };
  }

  // Fetch listing to build complete state
  const listing = await fetchListingWithLock(client, listingId);

  // Build complete state using centralized state manager
  const state = await TransactionStateManager.buildStateFromPurchase(
    client,
    existingPurchase,
    listing
  );

  return {
    isIdempotent: true,
    existingResult: state,
  };
}

