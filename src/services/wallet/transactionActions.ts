/**
 * Transaction Actions - Modern Transaction API
 * 
 * Modern transaction actions using the Transaction Orchestrator.
 * This is the recommended way to execute transactions.
 * 
 * Industry Best Practices:
 * - Single responsibility principle
 * - DRY (Don't Repeat Yourself)
 * - Consistent error handling
 * - Type-safe action creators
 * - Orchestrator pattern
 * - Single source of truth
 */

import { transactionOrchestrator, type TransactionOrchestratorOptions } from './transactionOrchestrator';
import type { TransactionRequest, TransactionResult } from './transactionService';
import type { WalletActionResult } from './actions';

// ============================================
// Re-export Types
// ============================================

export type { TransactionRequest, TransactionResult } from './transactionService';
export type TransactionActionOptions = TransactionOrchestratorOptions;

// ============================================
// Transaction Action Creators (Modern API)
// ============================================

/**
 * Execute a transaction action
 * 
 * Modern transaction action using Transaction Orchestrator.
 * This is the recommended way to execute transactions.
 * 
 * @param request - Transaction request
 * @param options - Orchestrator options
 * @returns Transaction result
 * 
 * @example
 * ```typescript
 * const result = await executeTransactionAction({
 *   operation: 'purchase',
 *   amount: 100,
 *   listingId: 'listing123',
 * });
 * 
 * if (result.success) {
 *   console.log('Transaction completed:', result.data);
 * }
 * ```
 */
export async function executeTransactionAction(
  request: TransactionRequest,
  options: TransactionActionOptions = {}
): Promise<WalletActionResult<TransactionResult>> {
  return transactionOrchestrator.execute(request, options);
}

/**
 * Purchase action
 * 
 * Modern purchase action using Transaction Orchestrator.
 * 
 * @example
 * ```typescript
 * const result = await purchaseAction('listing123', 100);
 * ```
 */
export async function purchaseAction(
  listingId: string,
  amount: number,
  description?: string,
  options: TransactionActionOptions = {}
): Promise<WalletActionResult<TransactionResult>> {
  return transactionOrchestrator.execute({
    operation: 'purchase',
    amount,
    listingId,
    description: description || `Purchase listing ${listingId}`,
  }, options);
}

/**
 * Sale action
 * 
 * Modern sale action using Transaction Orchestrator.
 * 
 * @example
 * ```typescript
 * const result = await saleAction('listing123', 100, 'buyer456');
 * ```
 */
export async function saleAction(
  listingId: string,
  amount: number,
  counterpartyId: string,
  description?: string,
  options: TransactionActionOptions = {}
): Promise<WalletActionResult<TransactionResult>> {
  return transactionOrchestrator.execute({
    operation: 'sale',
    amount,
    listingId,
    counterpartyId,
    description: description || `Sale of listing ${listingId}`,
  }, options);
}

/**
 * Refund action
 * 
 * Modern refund action using Transaction Orchestrator.
 * 
 * @example
 * ```typescript
 * const result = await refundAction('transaction123', 100);
 * ```
 */
export async function refundAction(
  transactionId: string,
  amount: number,
  description?: string,
  options: TransactionActionOptions = {}
): Promise<WalletActionResult<TransactionResult>> {
  return transactionOrchestrator.execute({
    operation: 'refund',
    amount,
    description: description || `Refund for transaction ${transactionId}`,
    metadata: { transactionId },
  }, options);
}

/**
 * Grant action
 * 
 * Modern grant action using Transaction Orchestrator.
 * 
 * @example
 * ```typescript
 * const result = await grantAction(100, 'Daily credit grant');
 * ```
 */
export async function grantAction(
  amount: number,
  description?: string,
  options: TransactionActionOptions = {}
): Promise<WalletActionResult<TransactionResult>> {
  return transactionOrchestrator.execute({
    operation: 'grant',
    amount,
    description: description || `Credit grant of ${amount}`,
  }, options);
}

// ============================================
// Batch Transaction Actions
// ============================================

/**
 * Execute multiple transactions in batch
 * 
 * Modern batch execution using Transaction Orchestrator.
 * 
 * @example
 * ```typescript
 * const results = await executeBatchTransactions([
 *   { operation: 'purchase', amount: 50, listingId: 'listing1' },
 *   { operation: 'purchase', amount: 50, listingId: 'listing2' },
 * ]);
 * ```
 */
export async function executeBatchTransactions(
  requests: TransactionRequest[],
  options: TransactionActionOptions = {}
): Promise<WalletActionResult<TransactionResult>[]> {
  return transactionOrchestrator.executeBatch(requests, options);
}

// ============================================
// Transaction State Helpers
// ============================================

import { walletStore, getWalletStoreActions } from './store';

/**
 * Get current transaction state
 */
export function getTransactionState() {
  return walletStore.getState().transactionState;
}

/**
 * Check if transaction is processing
 */
export function isTransactionProcessing(): boolean {
  return walletStore.getState().transactionState.isProcessing;
}

/**
 * Get current transaction
 */
export function getCurrentTransaction() {
  return walletStore.getState().transactionState.currentTransaction;
}

/**
 * Get pending transactions
 */
export function getPendingTransactions() {
  return walletStore.getState().transactionState.pendingTransactions;
}

/**
 * Clear transaction state
 */
export function clearTransactionState(): void {
  getWalletStoreActions().clearTransactionState();
}

