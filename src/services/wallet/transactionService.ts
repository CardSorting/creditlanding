/**
 * Transaction Service - Centralized Transaction Operations
 * 
 * Single source of truth for all credit transaction operations.
 * Implements industry best practices with saga pattern, centralized state,
 * and consistent error handling.
 * 
 * Industry Best Practices:
 * - Single responsibility (transaction orchestration)
 * - Saga pattern for complex operations
 * - Centralized state management
 * - DRY principles (no repeated transaction logic)
 * - Consistent error handling
 * - Type-safe operations
 * - Clear separation of concerns
 */

import { apiGet, apiPost } from '../../utils/api';
import { WalletErrorFactory } from './errors';
import { WalletSaga, WalletSagaBuilder, SagaStatus, type SagaContext } from './walletSaga';
import { SecurityService, type OperationSecurityContext } from './securityService';
import type { 
  WalletSummary, 
  CreditTransaction,
} from './types';
import { getWalletSummary as fetchWalletSummary } from './walletService';
import {
  getTransactionConfig,
  validateTransactionConfig,
  buildTransactionPayload,
  requiresBalanceCheck,
  getTransactionEndpoint,
} from './transactionConfig';

// ============================================
// Transaction Types
// ============================================

/**
 * Transaction operation types
 */
export type TransactionOperation = 
  | 'purchase' 
  | 'sale' 
  | 'refund' 
  | 'grant' 
  | 'transfer';

/**
 * Transaction request payload
 */
export interface TransactionRequest {
  operation: TransactionOperation;
  amount: number;
  listingId?: string;
  counterpartyId?: string;
  description?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Transaction result
 */
export interface TransactionResult {
  transaction: CreditTransaction;
  wallet: WalletSummary;
  success: boolean;
  timestamp: Date;
}

// ============================================
// Transaction Service Functions
// ============================================

/**
 * Execute a credit transaction with full saga orchestration
 * 
 * INTERNAL USE: This function is used internally by the Transaction Orchestrator.
 * For public use, use the Facade API: `transact()`, `purchase()`, `sell()`, etc.
 * 
 * @param request - Transaction request details
 * @param securityContext - Optional pre-validated security context
 * @returns Transaction result with updated wallet
 * 
 * @internal
 */
export async function executeTransaction(
  request: TransactionRequest,
  securityContext?: OperationSecurityContext
): Promise<TransactionResult> {
  // Validate transaction request
  const validation = validateTransactionRequest(request);
  if (!validation.valid) {
    throw WalletErrorFactory.createInvalidAmountError(
      request.amount,
      { validationError: validation.error }
    );
  }

  // Get or validate security context
  let context = securityContext;
  if (!context) {
    const securityValidation = await SecurityService.validateOperation(
      'transaction',
      {
        userId: request.metadata?.userId as string,
        amount: request.amount,
      }
    );

    if (!securityValidation.allowed || !securityValidation.context) {
      throw securityValidation.error || WalletErrorFactory.createUnknownError(
        new Error('Security validation failed'),
        { operation: 'transaction' }
      );
    }

    context = securityValidation.context;
  }

  // Create and execute transaction saga
  const saga = createTransactionSaga(request, context);
  const sagaResult = await saga.execute();

  // Handle saga result
  if (sagaResult.status === SagaStatus.COMPLETED && sagaResult.result) {
    const result = sagaResult.result as TransactionResult;

    // Log successful transaction
    SecurityService.logOperationCompletion(context, true);

    return result;
  }

  // Handle saga failure
  const error = sagaResult.error || WalletErrorFactory.createTransactionFailedError(
    new Error('Transaction saga failed'),
    { operation: request.operation, request }
  );

  // Log failed transaction
  SecurityService.logOperationCompletion(context, false, error);
  SecurityService.releaseOperation('transaction');

  throw error;
}

/**
 * Validate transaction request using centralized configuration
 */
function validateTransactionRequest(
  request: TransactionRequest
): { valid: boolean; error?: string } {
  if (!request.operation) {
    return { valid: false, error: 'Transaction operation is required' };
  }

  try {
    const config = getTransactionConfig(request.operation);
    return validateTransactionConfig(request, config);
  } catch (error) {
    return {
      valid: false,
      error: error instanceof Error ? error.message : 'Invalid transaction operation',
    };
  }
}

// ============================================
// Transaction Saga Creation
// ============================================

/**
 * Create transaction saga with full orchestration
 * 
 * Implements industry-standard saga pattern with:
 * - Pre-validation step
 * - Transaction execution step
 * - Wallet refresh step
 * - Compensation (rollback) support
 * - Retry logic with exponential backoff
 * 
 * @param request - Transaction request
 * @param securityContext - Security context from validation
 * @returns Configured saga orchestrator
 */
export function createTransactionSaga(
  request: TransactionRequest,
  securityContext: OperationSecurityContext
): WalletSaga {
  return WalletSagaBuilder
    .create('transaction', {
      transactionRequest: request,
      securityContext,
    })
    .addStep({
      name: 'validateTransaction',
      execute: async (input: any) => {
        const { transactionRequest } = input.metadata || {};
        
        if (!transactionRequest) {
          throw WalletErrorFactory.createTransactionValidationError(
            'Transaction request is required',
            {}
          );
        }

        // Validate using centralized configuration
        const validation = validateTransactionRequest(transactionRequest);
        if (!validation.valid) {
          throw WalletErrorFactory.createTransactionValidationError(
            validation.error || 'Transaction validation failed',
            { request: transactionRequest }
          );
        }

        // Check wallet balance for operations that require it
        // Re-fetch balance right before execution to prevent race conditions
        if (requiresBalanceCheck(transactionRequest.operation)) {
          const currentWallet = await fetchWalletSummary();
          
          // Validate balance is a valid number
          if (typeof currentWallet.balance !== 'number' || isNaN(currentWallet.balance)) {
            throw WalletErrorFactory.createTransactionValidationError(
              'Invalid wallet balance',
              { operation: transactionRequest.operation, balance: currentWallet.balance }
            );
          }
          
          // Validate amount is a valid number
          if (typeof transactionRequest.amount !== 'number' || isNaN(transactionRequest.amount) || transactionRequest.amount <= 0) {
            throw WalletErrorFactory.createInvalidAmountError(
              transactionRequest.amount,
              { operation: transactionRequest.operation }
            );
          }
          
          if (currentWallet.balance < transactionRequest.amount) {
            throw WalletErrorFactory.createInsufficientBalanceError(
              transactionRequest.amount,
              currentWallet.balance,
              { operation: transactionRequest.operation }
            );
          }
        }

        return { validated: true, timestamp: new Date() };
      },
      retry: {
        maxAttempts: 1,
        backoffMs: 0,
      },
    })
    .addStep({
      name: 'executeTransaction',
      execute: async (input: any, context: SagaContext) => {
        const { transactionRequest, securityContext } = (input.metadata || context.metadata || {}) as {
          transactionRequest?: TransactionRequest;
          securityContext?: OperationSecurityContext;
        };
        
        if (!transactionRequest || !securityContext) {
          throw WalletErrorFactory.createTransactionValidationError(
            'Transaction request and security context are required',
            {}
          );
        }

        // Re-validate balance right before execution to prevent race conditions
        if (requiresBalanceCheck(transactionRequest.operation)) {
          const currentWallet = await fetchWalletSummary();
          if (currentWallet.balance < transactionRequest.amount) {
            throw WalletErrorFactory.createInsufficientBalanceError(
              transactionRequest.amount,
              currentWallet.balance,
              { operation: transactionRequest.operation }
            );
          }
        }

        // Get security headers
        const headers = SecurityService.getSecurityHeaders(securityContext);

        // Build payload using centralized configuration
        const payload = buildTransactionPayload(transactionRequest);
        
        // Get endpoint using centralized configuration
        const endpoint = getTransactionEndpoint(transactionRequest.operation);

        // Execute transaction using configuration
        const wallet = await apiPost<WalletSummary>(
          endpoint,
          payload,
          { headers }
        );

        // Validate wallet response
        if (!wallet || typeof wallet.balance !== 'number') {
          throw WalletErrorFactory.createTransactionFailedError(
            new Error('Invalid wallet response from server'),
            { request: transactionRequest }
          );
        }

        // Find the new transaction in the wallet (most recent)
        const newTransaction = wallet.transactions[0];

        if (!newTransaction) {
          throw WalletErrorFactory.createTransactionFailedError(
            new Error('Transaction completed but no transaction record found'),
            { request: transactionRequest }
          );
        }

        // Validate transaction has required fields
        if (!newTransaction.id || typeof newTransaction.amount !== 'number') {
          throw WalletErrorFactory.createTransactionFailedError(
            new Error('Invalid transaction record returned from server'),
            { request: transactionRequest, transaction: newTransaction }
          );
        }

        return {
          transaction: newTransaction,
          wallet,
          success: true,
          timestamp: new Date(),
        } as TransactionResult;
      },
      compensate: async (input: any, output: TransactionResult, context: SagaContext) => {
        // Compensation logic for failed transactions
        // Uses centralized compensation function for consistency
        const transactionRequest = (input.metadata || context.metadata || {})?.transactionRequest as TransactionRequest | undefined;
        const securityContext = (input.metadata || context.metadata || {})?.securityContext as OperationSecurityContext | undefined;
        
        if (!transactionRequest || !securityContext || !output.transaction) {
          console.error('Compensation failed: Missing required context', {
            hasRequest: !!transactionRequest,
            hasSecurityContext: !!securityContext,
            hasTransaction: !!output.transaction,
          });
          return;
        }

        // Use centralized compensation function
        await compensateTransaction(transactionRequest, output, securityContext);
      },
      retry: {
        maxAttempts: 3,
        backoffMs: 1000,
      },
    })
    .addStep({
      name: 'refreshWallet',
      execute: async (input: any, context: SagaContext) => {
        // Final wallet refresh to ensure consistency
        const securityContext = (input.metadata || context.metadata || {})?.securityContext as OperationSecurityContext | undefined;
        
        if (!securityContext) {
          throw WalletErrorFactory.createTransactionValidationError(
            'Security context is required for wallet refresh',
            {}
          );
        }

        const headers = SecurityService.getSecurityHeaders(securityContext);
        
        const wallet = await apiGet<WalletSummary>(
          '/api/v1/marketplace/seller/wallet',
          { headers }
        );

        return wallet;
      },
      retry: {
        maxAttempts: 2,
        backoffMs: 500,
      },
    })
    .build();
}


// ============================================
// Transaction Compensation Helpers
// ============================================

/**
 * Compensate (rollback) a completed transaction
 * 
 * Implements saga pattern compensation to reverse transactions when
 * subsequent steps fail. This ensures data consistency.
 * 
 * @param transactionRequest - Original transaction request
 * @param transactionResult - Completed transaction result
 * @param securityContext - Security context for API calls
 * @returns Promise that resolves when compensation completes
 * 
 * @example
 * ```typescript
 * try {
 *   const result = await executeTransaction(request);
 * } catch (error) {
 *   // If later steps fail, compensate the transaction
 *   await compensateTransaction(request, result, securityContext);
 * }
 * ```
 */
export async function compensateTransaction(
  transactionRequest: TransactionRequest,
  transactionResult: TransactionResult,
  securityContext: OperationSecurityContext
): Promise<void> {
  const operation = transactionRequest.operation;
  const transactionId = transactionResult.transaction.id;
  const headers = SecurityService.getSecurityHeaders(securityContext);

  try {
    switch (operation) {
      case 'purchase':
        // Reverse purchase by creating a refund
        await apiPost<WalletSummary>(
          '/api/v1/marketplace/refunds',
          {
            transaction_id: transactionId,
            amount: transactionRequest.amount,
            description: `Compensation: Reversal of purchase transaction ${transactionId}`,
          },
          { headers }
        );
        break;

      case 'sale':
        // Reverse sale by refunding the buyer
        if (transactionRequest.counterpartyId) {
          await apiPost<WalletSummary>(
            '/api/v1/marketplace/refunds',
            {
              transaction_id: transactionId,
              amount: transactionRequest.amount,
              description: `Compensation: Reversal of sale transaction ${transactionId}`,
            },
            { headers }
          );
        }
        break;

      case 'grant':
        // Grants are typically non-reversible
        // Log for monitoring but don't attempt reversal
        console.warn('Grant compensation: Grants are typically non-reversible', {
          transactionId,
          amount: transactionRequest.amount,
        });
        break;

      case 'refund':
        // Refund of a refund - log for monitoring
        console.warn('Refund compensation: Refund of refund detected', {
          transactionId,
          amount: transactionRequest.amount,
        });
        break;

      default:
        console.warn('Compensation: Unknown operation type', {
          operation,
          transactionId,
        });
    }

    // Log successful compensation
    SecurityService.logOperationCompletion(securityContext, true);
    
  } catch (compensationError: unknown) {
    const error = compensationError instanceof Error
      ? compensationError
      : new Error('Compensation failed with unknown error');

    // Log compensation failure for monitoring
    SecurityService.logOperationCompletion(securityContext, false, 
      WalletErrorFactory.createTransactionRollbackError(error, {
        operation,
        transactionId,
        originalRequest: transactionRequest,
      })
    );

    // Re-throw to ensure caller knows compensation failed
    throw WalletErrorFactory.createTransactionRollbackError(error, {
      operation,
      transactionId,
      originalRequest: transactionRequest,
    });
  }
}

// ============================================
// Transaction Helper Functions
// ============================================

/**
 * Create purchase transaction request
 */
export function createPurchaseRequest(
  listingId: string,
  amount: number,
  description?: string
): TransactionRequest {
  return {
    operation: 'purchase',
    amount,
    listingId,
    description: description || `Purchase listing ${listingId}`,
  };
}

/**
 * Create sale transaction request
 */
export function createSaleRequest(
  listingId: string,
  amount: number,
  counterpartyId: string,
  description?: string
): TransactionRequest {
  return {
    operation: 'sale',
    amount,
    listingId,
    counterpartyId,
    description: description || `Sale of listing ${listingId}`,
  };
}

/**
 * Create refund transaction request
 */
export function createRefundRequest(
  transactionId: string,
  amount: number,
  description?: string
): TransactionRequest {
  return {
    operation: 'refund',
    amount,
    description: description || `Refund for transaction ${transactionId}`,
    metadata: { transactionId },
  };
}

/**
 * Create grant transaction request
 */
export function createGrantRequest(
  amount: number,
  description?: string
): TransactionRequest {
  return {
    operation: 'grant',
    amount,
    description: description || `Credit grant of ${amount}`,
  };
}

