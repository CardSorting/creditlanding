/**
 * Transaction Orchestrator - Unified Transaction Coordinator
 * 
 * Single source of truth for all transaction operations.
 * Coordinates saga pattern, state management, validation, analytics, and error handling.
 * 
 * Industry Best Practices:
 * - Orchestrator pattern
 * - Single responsibility (transaction coordination)
 * - Centralized state management
 * - Saga pattern integration
 * - DRY principles
 * - Consistent error handling
 * - Reduced boilerplate
 * - Clear, simple API
 */

import { WalletErrorFactory } from './errors';
import { SecurityService, type OperationSecurityContext } from './securityService';
import { transactionManager, type TransactionManagerOptions } from './transactionManager';
import { validateTransaction as validateTransactionRequest, type ValidationContext } from './transactionValidation';
import { calculateTransactionAnalytics, detectTransactionPatterns, getTransactionHealth } from './transactionAnalytics';
import { queueTransaction, getQueueStats } from './transactionQueue';
import { executeBatch, type BatchTransactionRequest } from './transactionBatch';
import type { TransactionRequest, TransactionResult } from './transactionService';
import type { WalletActionResult } from './actions';

// ============================================
// Orchestrator Types
// ============================================

export interface TransactionOrchestratorOptions extends Omit<TransactionManagerOptions, 'onSuccess' | 'onError'> {
  /** Enable validation before execution */
  validate?: boolean;
  
  /** Validation rules to apply */
  validationRules?: string[];
  
  /** Validation context */
  validationContext?: Partial<ValidationContext>;
  
  /** Enable analytics tracking */
  trackAnalytics?: boolean;
  
  /** Queue if offline */
  queueIfOffline?: boolean;
  
  /** Priority for queued transactions */
  queuePriority?: number;
  
  /** Enable pattern detection */
  detectPatterns?: boolean;
  
  /** Custom error handler */
  onError?: (error: Error, context: TransactionContext) => void | Promise<void>;
  
  /** Custom success handler */
  onSuccess?: (result: TransactionResult, context: TransactionContext) => void | Promise<void>;
}

export interface TransactionContext {
  /** Transaction request */
  request: TransactionRequest;
  
  /** Security context */
  securityContext?: OperationSecurityContext;
  
  /** Validation results */
  validation?: {
    valid: boolean;
    errors: string[];
    warnings: string[];
  };
  
  /** Analytics data */
  analytics?: {
    preTransaction: any;
    postTransaction: any;
  };
  
  /** Detected patterns */
  patterns?: any[];
  
  /** Queue information */
  queued?: {
    queueId: string;
    queuedAt: Date;
  };
  
  /** Execution metadata */
  metadata: Record<string, unknown>;
}

// ============================================
// Transaction Orchestrator
// ============================================

/**
 * Transaction Orchestrator
 * 
 * Unified coordinator for all transaction operations.
 * Handles validation, security, execution, analytics, and error handling.
 */
export class TransactionOrchestrator {
  /**
   * Execute a transaction with full orchestration
   * 
   * This is the single entry point for all transaction operations.
   * It coordinates all aspects of transaction processing:
   * - Validation
   * - Security
   * - Execution
   * - Analytics
   * - Error handling
   * - State management
   * 
   * @example
   * ```typescript
   * const orchestrator = new TransactionOrchestrator();
   * const result = await orchestrator.execute({
   *   operation: 'purchase',
   *   amount: 100,
   *   listingId: 'listing123',
   * }, {
   *   validate: true,
   *   trackAnalytics: true,
   *   queueIfOffline: true,
   * });
   * ```
   */
  async execute(
    request: TransactionRequest,
    options: TransactionOrchestratorOptions = {}
  ): Promise<WalletActionResult<TransactionResult>> {
    const context: TransactionContext = {
      request,
      metadata: {
        timestamp: new Date(),
        ...options.metadata,
      },
    };

    try {
      // Step 1: Validation (if enabled)
      if (options.validate !== false) {
        const validation = await this.validateTransaction(request, options);
        context.validation = validation;
        
        if (!validation.valid) {
          const error = WalletErrorFactory.createTransactionValidationError(
            validation.errors.join(', '),
            { request, validation }
          );
          
          if (options.onError) {
            await options.onError(error, context);
          }
          
          if (options.throwOnError) {
            throw error;
          }
          
          return {
            success: false,
            error,
            metadata: context.metadata,
          };
        }
      }

      // Step 2: Security validation
      const securityValidation = await SecurityService.validateOperation('transaction', {
        userId: options.metadata?.userId as string,
        amount: request.amount,
      });

      if (!securityValidation.allowed || !securityValidation.context) {
        const error = securityValidation.error || WalletErrorFactory.createUnknownError(
          new Error('Security validation failed'),
          { request }
        );
        
        if (options.onError) {
          await options.onError(error, context);
        }
        
        if (options.throwOnError) {
          throw error;
        }
        
        return {
          success: false,
          error,
          metadata: context.metadata,
        };
      }

      context.securityContext = securityValidation.context;

      // Step 3: Pre-transaction analytics (if enabled)
      let preAnalytics: any = null;
      if (options.trackAnalytics) {
        preAnalytics = calculateTransactionAnalytics();
        context.analytics = {
          preTransaction: preAnalytics,
          postTransaction: preAnalytics, // Will be updated after transaction
        };
      }

      // Step 4: Pattern detection (if enabled)
      if (options.detectPatterns) {
        context.patterns = detectTransactionPatterns();
      }

      // Step 5: Check if offline and queue if needed
      if (options.queueIfOffline && typeof navigator !== 'undefined' && !navigator.onLine) {
        // Extract manager options for queue
        const {
          validate: _validate,
          validationRules: _validationRules,
          validationContext: _validationContext,
          trackAnalytics: _trackAnalytics,
          queueIfOffline: _queueIfOffline,
          queuePriority: _queuePriority,
          detectPatterns: _detectPatterns,
          onSuccess: _onSuccess,
          onError: _onError,
          ...managerOptions
        } = options;
        
        const queueId = queueTransaction(request, managerOptions, options.queuePriority || 0);
        context.queued = {
          queueId,
          queuedAt: new Date(),
        };
        
        return {
          success: true,
          metadata: {
            ...context.metadata,
            queued: true,
            queueId,
          },
        };
      }

      // Step 6: Execute transaction
      // Extract orchestrator-specific options and create manager options
      const {
        validate: _validate,
        validationRules: _validationRules,
        validationContext: _validationContext,
        trackAnalytics: _trackAnalytics,
        queueIfOffline: _queueIfOffline,
        queuePriority: _queuePriority,
        detectPatterns: _detectPatterns,
        onSuccess: orchestratorOnSuccess,
        onError: orchestratorOnError,
        ...baseManagerOptions
      } = options;
      
      // Create manager options without orchestrator-specific callbacks
      const managerOptions: TransactionManagerOptions = {
        ...baseManagerOptions,
        metadata: {
          ...baseManagerOptions.metadata,
          orchestratorContext: context,
        },
      };
      
      const result = await transactionManager.execute(request, managerOptions);

      // Step 7: Post-transaction analytics (if enabled)
      if (options.trackAnalytics && result.success && result.data) {
        const postAnalytics = calculateTransactionAnalytics();
        context.analytics = {
          preTransaction: preAnalytics || postAnalytics,
          postTransaction: postAnalytics,
        };
      }

      // Step 8: Success handler
      if (result.success && result.data && options.onSuccess) {
        await options.onSuccess(result.data, context);
      }

      return {
        ...result,
        metadata: {
          ...result.metadata,
          ...context.metadata,
          orchestratorContext: context,
        },
      };

    } catch (error: unknown) {
      const walletError = error instanceof Error
        ? WalletErrorFactory.fromApiError(error, { request })
        : WalletErrorFactory.createUnknownError(
            new Error('Transaction orchestration failed'),
            { request }
          );

      // Error handler
      if (options.onError) {
        await options.onError(walletError, context);
      }

      if (options.throwOnError) {
        throw walletError;
      }

      return {
        success: false,
        error: walletError,
        metadata: context.metadata,
      };
    }
  }

  /**
   * Execute multiple transactions in batch
   */
  async executeBatch(
    requests: TransactionRequest[],
    options: TransactionOrchestratorOptions = {}
  ): Promise<WalletActionResult<TransactionResult>[]> {
    // Extract orchestrator-specific options
    const {
      validate: _validate,
      validationRules: _validationRules,
      validationContext: _validationContext,
      trackAnalytics: _trackAnalytics,
      queueIfOffline: _queueIfOffline,
      queuePriority: _queuePriority,
      detectPatterns: _detectPatterns,
      onSuccess: _onSuccess,
      onError: _onError,
      ...managerOptions
    } = options;
    
    const batchRequests: BatchTransactionRequest[] = requests.map(request => ({
      request,
      options: managerOptions,
    }));

    const batchResult = await executeBatch(batchRequests, {
      stopOnError: options.throwOnError || false,
      maxConcurrent: 3,
    });

    return batchResult.results.map(r => r.result);
  }

  /**
   * Validate transaction
   */
  private async validateTransaction(
    request: TransactionRequest,
    options: TransactionOrchestratorOptions
  ): Promise<{ valid: boolean; errors: string[]; warnings: string[] }> {
    const validationResult = await validateTransactionRequest(
      request,
      options.validationRules,
      {
        ...options.validationContext,
        userId: options.metadata?.userId as string,
      }
    );

    return {
      valid: validationResult.valid,
      errors: validationResult.errors,
      warnings: validationResult.warnings,
    };
  }

  /**
   * Get transaction health
   */
  getHealth(): {
    score: number;
    status: 'healthy' | 'warning' | 'critical';
    issues: string[];
    recommendations: string[];
  } {
    return getTransactionHealth();
  }

  /**
   * Get queue statistics
   */
  getQueueStats() {
    return getQueueStats();
  }
}

// ============================================
// Singleton Instance
// ============================================

/**
 * Default transaction orchestrator instance
 * Use this for most cases to avoid creating multiple instances
 */
export const transactionOrchestrator = new TransactionOrchestrator();

// ============================================
// Convenience Functions
// ============================================

/**
 * Execute transaction with full orchestration (convenience function)
 */
export async function executeTransactionWithOrchestration(
  request: TransactionRequest,
  options?: TransactionOrchestratorOptions
): Promise<WalletActionResult<TransactionResult>> {
  return transactionOrchestrator.execute(request, options);
}

/**
 * Execute batch transactions with orchestration (convenience function)
 */
export async function executeBatchWithOrchestration(
  requests: TransactionRequest[],
  options?: TransactionOrchestratorOptions
): Promise<WalletActionResult<TransactionResult>[]> {
  return transactionOrchestrator.executeBatch(requests, options);
}

