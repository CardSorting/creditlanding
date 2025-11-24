/**
 * Transaction Manager - Internal Transaction Executor
 * 
 * INTERNAL USE: This is used internally by the Transaction Orchestrator.
 * For public use, use the Facade API: `transact()`, `purchase()`, `sell()`, etc.
 * 
 * Industry Best Practices:
 * - Facade pattern
 * - Single responsibility
 * - DRY principles
 * - Reduced boilerplate
 * - Type-safe operations
 * - Clear, simple API
 * 
 * @internal
 */

import { getWalletStoreActions, getWalletStoreState } from './store';
import { WalletErrorFactory } from './errors';
import { executeWalletAction, type ActionExecutorOptions } from './actionExecutor';
import {
  createTransactionSaga,
  type TransactionRequest,
  type TransactionResult,
  createPurchaseRequest,
  createSaleRequest,
  createRefundRequest,
  createGrantRequest,
} from './transactionService';
import {
  getTransactionConfig,
  validateTransactionConfig,
} from './transactionConfig';
import type { WalletActionResult } from './actions';

// ============================================
// Transaction Manager Types
// ============================================

export interface TransactionManagerOptions extends ActionExecutorOptions {
  /** Auto-generate description if not provided */
  autoDescription?: boolean;
  
  /** Skip validation (use with caution) */
  skipValidation?: boolean;
}

// ============================================
// Transaction Manager
// ============================================

/**
 * Transaction Manager
 * 
 * High-level facade for transaction operations that reduces boilerplate
 * and provides a clean, consistent API.
 */
export class TransactionManager {
  /**
   * Execute a transaction with automatic configuration and validation
   * 
   * This is the recommended way to execute transactions.
   * It handles all the boilerplate automatically.
   * 
   * @example
   * ```typescript
   * const manager = new TransactionManager();
   * const result = await manager.execute({
   *   operation: 'purchase',
   *   amount: 100,
   *   listingId: 'listing123',
   * });
   * ```
   */
  async execute(
    request: TransactionRequest,
    options: TransactionManagerOptions = {}
  ): Promise<WalletActionResult<TransactionResult>> {
    const actions = getWalletStoreActions();
    
    // Auto-generate description if needed
    if (options.autoDescription !== false && !request.description) {
      const config = getTransactionConfig(request.operation);
      request.description = config.descriptionTemplate(request);
    }

    // Validate request against configuration
    if (!options.skipValidation) {
      const config = getTransactionConfig(request.operation);
      const validation = validateTransactionConfig(request, config);
      
      if (!validation.valid) {
        const error = WalletErrorFactory.createTransactionValidationError(
          validation.error || 'Transaction validation failed',
          { request, config }
        );
        
        if (options.throwOnError) {
          throw error;
        }
        
        actions.setFailure(error, 'transaction');
        return {
          success: false,
          error,
          metadata: { request },
        };
      }
    }

    // Generate transaction ID for tracking
    const transactionId = this.generateTransactionId();
    const optimistic = options.optimistic ?? false;

    // Handle optimistic updates with timeout cleanup
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    if (optimistic) {
      actions.addPendingTransaction({
        id: transactionId,
        operation: request.operation,
        amount: request.amount,
        timestamp: new Date(),
      });
      actions.setTransactionProcessing(true);
      
      // Set timeout to clean up pending transaction if it hangs
      timeoutId = setTimeout(() => {
        const actions = getWalletStoreActions();
        const currentState = getWalletStoreState();
        const pendingTx = currentState.transactionState.pendingTransactions.find(
          tx => tx.id === transactionId
        );
        if (pendingTx) {
          console.warn(`Pending transaction ${transactionId} timed out, cleaning up`, {
            transactionId,
            operation: request.operation,
            amount: request.amount,
            timeout: 30000, // 30 seconds
          });
          actions.removePendingTransaction(transactionId);
          actions.setTransactionProcessing(false);
        }
      }, 30000); // 30 second timeout
    }

    try {
      // Execute transaction using centralized action executor
      const result = await executeWalletAction<TransactionResult>(
        'transaction',
        async () => {
          const securityContext = (options as any).__securityContext;
          if (!securityContext) {
            throw WalletErrorFactory.createUnknownError(
              new Error('Security context not available'),
              { request }
            );
          }
          return createTransactionSaga(request, securityContext);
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

      // Handle success
      if (result.success && result.data) {
        this.handleTransactionSuccess(result.data, transactionId, optimistic, timeoutId);
        return result;
      }

      // Handle failure
      this.handleTransactionFailure(transactionId, optimistic, result.error, timeoutId);
      return result;
    } catch (error: unknown) {
      this.handleTransactionFailure(transactionId, optimistic, error, timeoutId);
      
      const walletError = error instanceof Error
        ? WalletErrorFactory.fromApiError(error, { request })
        : WalletErrorFactory.createUnknownError(
            new Error('Transaction failed'),
            { request }
          );

      if (options.throwOnError) {
        throw walletError;
      }

      return {
        success: false,
        error: walletError,
        metadata: { request, transactionId },
      };
    }
  }

  /**
   * Purchase credits (simplified API)
   */
  async purchase(
    listingId: string,
    amount: number,
    description?: string,
    options?: TransactionManagerOptions
  ): Promise<WalletActionResult<TransactionResult>> {
    const request = createPurchaseRequest(listingId, amount, description);
    return this.execute(request, options);
  }

  /**
   * Sell credits (simplified API)
   */
  async sell(
    listingId: string,
    amount: number,
    counterpartyId: string,
    description?: string,
    options?: TransactionManagerOptions
  ): Promise<WalletActionResult<TransactionResult>> {
    const request = createSaleRequest(listingId, amount, counterpartyId, description);
    return this.execute(request, options);
  }

  /**
   * Refund transaction (simplified API)
   */
  async refund(
    transactionId: string,
    amount: number,
    description?: string,
    options?: TransactionManagerOptions
  ): Promise<WalletActionResult<TransactionResult>> {
    const request = createRefundRequest(transactionId, amount, description);
    return this.execute(request, options);
  }

  /**
   * Grant credits (simplified API)
   */
  async grant(
    amount: number,
    description?: string,
    options?: TransactionManagerOptions
  ): Promise<WalletActionResult<TransactionResult>> {
    const request = createGrantRequest(amount, description);
    return this.execute(request, options);
  }

  /**
   * Execute multiple transactions in sequence
   */
  async executeBatch(
    requests: TransactionRequest[],
    options: TransactionManagerOptions = {}
  ): Promise<WalletActionResult<TransactionResult>[]> {
    const results: WalletActionResult<TransactionResult>[] = [];

    for (const request of requests) {
      const result = await this.execute(request, options);
      results.push(result);

      // Stop on first failure if throwOnError is true
      if (!result.success && options.throwOnError) {
        break;
      }
    }

    return results;
  }

  // ============================================
  // Private Helpers
  // ============================================

  /**
   * Handle successful transaction
   */
  private handleTransactionSuccess(
    result: TransactionResult,
    transactionId: string,
    optimistic: boolean,
    timeoutId?: ReturnType<typeof setTimeout>
  ): void {
    const actions = getWalletStoreActions();

    if (optimistic) {
      actions.removePendingTransaction(transactionId);
      // Clear timeout if it exists
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    }

    actions.setWallet(result.wallet);
    actions.setCurrentTransaction(result.transaction);
    actions.addTransactionToHistory(result.transaction);
    actions.setTransactionProcessing(false);
    actions.setLastUpdated(new Date());
  }

  /**
   * Handle failed transaction
   */
  private handleTransactionFailure(
    transactionId: string,
    optimistic: boolean,
    error?: unknown,
    timeoutId?: ReturnType<typeof setTimeout>
  ): void {
    const actions = getWalletStoreActions();

    if (optimistic) {
      actions.removePendingTransaction(transactionId);
      // Clear timeout if it exists
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    }

    actions.setTransactionProcessing(false);

    if (error) {
      const walletError = error instanceof Error
        ? WalletErrorFactory.fromApiError(error, {})
        : WalletErrorFactory.createUnknownError(
            new Error('Transaction failed'),
            {}
          );
      actions.setFailure(walletError, 'transaction');
    }
  }

  /**
   * Generate unique transaction ID using UUID
   */
  private generateTransactionId(): string {
    // Use crypto.randomUUID if available, otherwise fallback to timestamp + random
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return `tx_${crypto.randomUUID()}`;
    }
    // Fallback: timestamp + high-precision random
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    return `tx_${timestamp}_${random}`;
  }
}

// ============================================
// Singleton Instance
// ============================================

/**
 * Default transaction manager instance
 * Use this for most cases to avoid creating multiple instances
 */
export const transactionManager = new TransactionManager();

// ============================================
// Convenience Functions
// ============================================

/**
 * Execute transaction (convenience function)
 */
export async function executeTransaction(
  request: TransactionRequest,
  options?: TransactionManagerOptions
): Promise<WalletActionResult<TransactionResult>> {
  return transactionManager.execute(request, options);
}

/**
 * Purchase credits (convenience function)
 */
export async function purchaseCredits(
  listingId: string,
  amount: number,
  description?: string,
  options?: TransactionManagerOptions
): Promise<WalletActionResult<TransactionResult>> {
  return transactionManager.purchase(listingId, amount, description, options);
}

/**
 * Sell credits (convenience function)
 */
export async function sellCredits(
  listingId: string,
  amount: number,
  counterpartyId: string,
  description?: string,
  options?: TransactionManagerOptions
): Promise<WalletActionResult<TransactionResult>> {
  return transactionManager.sell(listingId, amount, counterpartyId, description, options);
}

/**
 * Refund transaction (convenience function)
 */
export async function refundTransaction(
  transactionId: string,
  amount: number,
  description?: string,
  options?: TransactionManagerOptions
): Promise<WalletActionResult<TransactionResult>> {
  return transactionManager.refund(transactionId, amount, description, options);
}

/**
 * Grant credits (convenience function)
 */
export async function grantCredits(
  amount: number,
  description?: string,
  options?: TransactionManagerOptions
): Promise<WalletActionResult<TransactionResult>> {
  return transactionManager.grant(amount, description, options);
}

