/**
 * Transaction Actions - Unified Transaction Action Creators
 * 
 * Centralized action creators for all transaction operations.
 * Provides a DRY, consistent interface for transaction operations.
 * 
 * Industry Best Practices:
 * - Single responsibility principle
 * - DRY (Don't Repeat Yourself)
 * - Consistent error handling
 * - Type-safe action creators
 * - Saga pattern integration
 * - Optimistic updates support
 * - Centralized action executor
 * - Single source of truth
 */

import { walletStore, getWalletStoreActions } from './store';
import { WalletErrorFactory } from './errors';
import { executeWalletAction, createWalletAction, type ActionExecutorOptions } from './actionExecutor';
import { 
  executeTransaction,
  createTransactionSaga,
  type TransactionRequest,
  type TransactionResult,
  createPurchaseRequest,
  createSaleRequest,
  createRefundRequest,
  createGrantRequest,
} from './transactionService';
import type { WalletSummary } from './types';
import type { WalletActionResult } from './actions';

// ============================================
// Re-export Types
// ============================================

export type { TransactionRequest, TransactionResult } from './transactionService';
export type TransactionActionOptions = ActionExecutorOptions;

// ============================================
// Transaction Action Creators
// ============================================

/**
 * Execute a transaction action
 * 
 * Unified action for all transaction operations (purchase, sale, refund, grant).
 * Uses centralized transaction service with saga pattern orchestration.
 * 
 * @param request - Transaction request
 * @param options - Action executor options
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
  const actions = getWalletStoreActions();
  const transactionId = `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  // Add pending transaction for optimistic UI updates
  if (options.optimistic) {
    actions.addPendingTransaction({
      id: transactionId,
      operation: request.operation,
      amount: request.amount,
      timestamp: new Date(),
    });
    actions.setTransactionProcessing(true);
  }

  try {
    // Execute transaction using centralized service
    const result = await executeWalletAction<TransactionResult>(
      'transaction',
      async () => {
        // Security context is automatically provided by actionExecutor
        const securityContext = (options as any).__securityContext;
        
        // Create saga with security context
        return createTransactionSaga(request, securityContext!);
      },
      {
        ...options,
        updateStore: true,
        metadata: {
          ...options.metadata,
          transactionRequest: request,
          transactionId,
        },
      }
    );

    // Handle result
    if (result.success && result.data) {
      // Remove pending transaction
      if (options.optimistic) {
        actions.removePendingTransaction(transactionId);
      }

      // Update wallet state
      actions.setWallet(result.data.wallet);
      actions.setCurrentTransaction(result.data.transaction);
      actions.addTransactionToHistory(result.data.transaction);
      actions.setTransactionProcessing(false);
      actions.setLastUpdated(new Date());

      return result;
    }

    // Handle failure
    if (options.optimistic) {
      actions.removePendingTransaction(transactionId);
      actions.setTransactionProcessing(false);
    }

    return result;
  } catch (error: unknown) {
    // Handle errors
    if (options.optimistic) {
      actions.removePendingTransaction(transactionId);
      actions.setTransactionProcessing(false);
    }

    const walletError = error instanceof Error
      ? WalletErrorFactory.fromApiError(error, { 
          operation: 'transaction',
          transactionRequest: request,
        })
      : WalletErrorFactory.createUnknownError(
          new Error('Transaction failed'),
          { operation: 'transaction', transactionRequest: request }
        );

    actions.setFailure(walletError, 'transaction');

    if (options.throwOnError) {
      throw walletError;
    }

    return {
      success: false,
      error: walletError,
      metadata: {
        operation: 'transaction',
        transactionRequest: request,
        transactionId,
      },
    };
  }
}

/**
 * Purchase action
 * 
 * Simplified action creator for purchase transactions.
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
  const request = createPurchaseRequest(listingId, amount, description);
  return executeTransactionAction(request, options);
}

/**
 * Sale action
 * 
 * Simplified action creator for sale transactions.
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
  const request = createSaleRequest(listingId, amount, counterpartyId, description);
  return executeTransactionAction(request, options);
}

/**
 * Refund action
 * 
 * Simplified action creator for refund transactions.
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
  const request = createRefundRequest(transactionId, amount, description);
  return executeTransactionAction(request, options);
}

/**
 * Grant action
 * 
 * Simplified action creator for grant transactions.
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
  const request = createGrantRequest(amount, description);
  return executeTransactionAction(request, options);
}

// ============================================
// Batch Transaction Actions
// ============================================

/**
 * Execute multiple transactions in sequence
 * 
 * Useful for complex operations that require multiple transactions.
 * 
 * @example
 * ```typescript
 * const results = await executeBatchTransactions([
 *   () => purchaseAction('listing1', 50),
 *   () => purchaseAction('listing2', 50),
 * ]);
 * ```
 */
export async function executeBatchTransactions(
  transactions: Array<() => Promise<WalletActionResult<TransactionResult>>>,
  options: TransactionActionOptions = {}
): Promise<WalletActionResult<TransactionResult>[]> {
  const results: WalletActionResult<TransactionResult>[] = [];

  for (const transaction of transactions) {
    const result = await transaction();
    results.push(result);

    // Stop on first failure if throwOnError is true
    if (!result.success && options.throwOnError) {
      break;
    }
  }

  return results;
}

// ============================================
// Transaction State Helpers
// ============================================

/**
 * Get current transaction state
 */
export function getTransactionState() {
  const state = walletStore.getState();
  return state.transactionState;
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

