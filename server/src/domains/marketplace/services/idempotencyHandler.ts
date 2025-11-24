/**
 * Idempotency Handler
 * 
 * Centralized idempotency handling for transactions.
 * Provides consistent idempotency checking and result retrieval.
 */

import { PoolClient } from 'pg';
import { InternalServerError } from '../../../shared/errors';
import { WalletService } from '../../credits';
import { fetchPurchaseByIdempotencyKey, fetchPurchaseTransactions } from './transactionHelpers';
import type { MarketplacePurchase, CreditWallet, CreditTransaction } from '../types';
import type { PurchaseTransactionResult } from './transactionCoordinator';

// ============================================
// Idempotency Handler
// ============================================

export interface IdempotencyCheckResult {
  isIdempotent: boolean;
  existingResult?: PurchaseTransactionResult;
}

/**
 * Check idempotency and return existing result if found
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

  // Fetch current wallet states
  const buyerWallet = await WalletService.ensureWallet(buyerId, client);
  const sellerWallet = await WalletService.ensureWallet(existingPurchase.seller_id, client);

  // Fetch transactions
  const transactions = await fetchPurchaseTransactions(
    client,
    listingId,
    buyerId,
    existingPurchase.seller_id
  );

  if (!transactions.buyerTransaction || !transactions.sellerTransaction) {
    throw new InternalServerError('Transaction records not found for existing purchase');
  }

  return {
    isIdempotent: true,
    existingResult: {
      purchase: existingPurchase,
      buyerWallet,
      sellerWallet,
      buyerTransaction: transactions.buyerTransaction,
      sellerTransaction: transactions.sellerTransaction,
    },
  };
}

