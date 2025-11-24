/**
 * Transaction Facade - Simplified Transaction API
 * 
 * Ultra-simplified facade that provides the cleanest possible API
 * for transaction operations. Hides all complexity behind a simple interface.
 * 
 * Industry Best Practices:
 * - Facade pattern
 * - Single responsibility (simplified API)
 * - DRY principles
 * - Minimal boilerplate
 * - Clear, intuitive API
 * - Single source of truth
 */

import { transactionOrchestrator, type TransactionOrchestratorOptions } from './transactionOrchestrator';
import type { TransactionRequest, TransactionResult } from './transactionService';
import type { WalletActionResult } from './actions';

// ============================================
// Simplified Transaction API
// ============================================

/**
 * Execute a transaction (simplified API)
 * 
 * This is the simplest way to execute a transaction.
 * All complexity is handled automatically.
 * 
 * @example
 * ```typescript
 * import { transact } from '@/services/wallet';
 * 
 * const result = await transact({
 *   operation: 'purchase',
 *   amount: 100,
 *   listingId: 'listing123',
 * });
 * 
 * if (result.success) {
 *   console.log('Success!', result.data);
 * }
 * ```
 */
export async function transact(
  request: TransactionRequest,
  options?: TransactionOrchestratorOptions
): Promise<WalletActionResult<TransactionResult>> {
  return transactionOrchestrator.execute(request, {
    validate: true,
    trackAnalytics: true,
    queueIfOffline: true,
    detectPatterns: true,
    ...options,
  });
}

/**
 * Purchase credits (simplified API)
 */
export async function purchase(
  listingId: string,
  amount: number,
  description?: string,
  options?: TransactionOrchestratorOptions
): Promise<WalletActionResult<TransactionResult>> {
  return transact({
    operation: 'purchase',
    amount,
    listingId,
    description: description || `Purchase listing ${listingId}`,
  }, options);
}

/**
 * Sell credits (simplified API)
 */
export async function sell(
  listingId: string,
  amount: number,
  counterpartyId: string,
  description?: string,
  options?: TransactionOrchestratorOptions
): Promise<WalletActionResult<TransactionResult>> {
  return transact({
    operation: 'sale',
    amount,
    listingId,
    counterpartyId,
    description: description || `Sale of listing ${listingId}`,
  }, options);
}

/**
 * Refund transaction (simplified API)
 */
export async function refund(
  transactionId: string,
  amount: number,
  description?: string,
  options?: TransactionOrchestratorOptions
): Promise<WalletActionResult<TransactionResult>> {
  return transact({
    operation: 'refund',
    amount,
    description: description || `Refund for transaction ${transactionId}`,
    metadata: { transactionId },
  }, options);
}

/**
 * Grant credits (simplified API)
 */
export async function grant(
  amount: number,
  description?: string,
  options?: TransactionOrchestratorOptions
): Promise<WalletActionResult<TransactionResult>> {
  return transact({
    operation: 'grant',
    amount,
    description: description || `Credit grant of ${amount}`,
  }, options);
}

/**
 * Execute multiple transactions (simplified API)
 */
export async function transactBatch(
  requests: TransactionRequest[],
  options?: TransactionOrchestratorOptions
): Promise<WalletActionResult<TransactionResult>[]> {
  return transactionOrchestrator.executeBatch(requests, {
    validate: true,
    trackAnalytics: true,
    queueIfOffline: true,
    ...options,
  });
}

// ============================================
// Utility Functions
// ============================================

/**
 * Get transaction health (simplified API)
 */
export function getHealth() {
  return transactionOrchestrator.getHealth();
}

/**
 * Get queue statistics (simplified API)
 */
export function getQueue() {
  return transactionOrchestrator.getQueueStats();
}

