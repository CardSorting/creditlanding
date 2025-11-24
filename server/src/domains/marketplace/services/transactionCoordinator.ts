/**
 * Marketplace Transaction Coordinator
 * 
 * Single Source of Truth for all marketplace transaction operations
 * 
 * This service coordinates complex marketplace transactions using:
 * - Centralized transaction state management (single source of truth)
 * - Centralized Credits Domain services
 * - Saga pattern for multi-step operations
 * - Idempotency support
 * - Proper error handling and rollback
 * - DRY principles to reduce boilerplate
 * 
 * Industry Best Practices:
 * - Atomic operations within database transactions
 * - Idempotency keys for safe retries
 * - Proper isolation levels (SERIALIZABLE)
 * - Comprehensive validation before execution
 * - Clear separation of concerns
 * - Centralized state management
 */

import { PoolClient } from 'pg';
import { BadRequestError, InternalServerError, NotFoundError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { 
  CreditService, 
  TransactionService,
  withTransaction 
} from '../../credits';
import { ERROR_MESSAGES, TRANSACTION } from '../constants';
import type { CreditTransaction } from '../types';
import {
  fetchListingWithLock,
  validateRules,
  handleConstraintViolation,
} from './transactionHelpers';
import { TransactionErrorFactory } from './transactionErrors';
import { createPurchaseValidationRules } from './validationRules';
import { handleIdempotency } from './idempotencyHandler';
import {
  getPurchaseTransactionSteps,
} from './transactionSteps';
import { SagaOrchestrator, SagaBuilder, SagaStatus } from './sagaOrchestrator';
import { 
  TransactionStateManager, 
  TransactionStateBuilder,
  type TransactionState 
} from './transactionState';

// ============================================
// Transaction Result Types
// ============================================

export interface PurchaseTransactionResult {
  purchase: TransactionState['purchase'];
  buyerWallet: TransactionState['buyerWallet'];
  sellerWallet: TransactionState['sellerWallet'];
  buyerTransaction: TransactionState['buyerTransaction'];
  sellerTransaction: TransactionState['sellerTransaction'];
}

// ============================================
// Validation Result Types
// ============================================

export interface PurchaseValidationResult {
  listing: TransactionState['listing'];
  buyerWallet: TransactionState['buyerWallet'];
  sellerWallet: TransactionState['sellerWallet'];
  isValid: boolean;
  errors: string[];
}

// ============================================
// Marketplace Transaction Coordinator
// ============================================

/**
 * Centralized coordinator for all marketplace transactions
 * Provides single source of truth for transaction logic
 */
export class MarketplaceTransactionCoordinator {
  /**
   * Validate purchase eligibility
   * Returns validation result with detailed error information
   * 
   * Uses validation rules factory for centralized, reusable validation logic
   * Uses centralized state manager for wallet loading
   */
  static async validatePurchase(
    client: PoolClient,
    listingId: string,
    buyerId: string
  ): Promise<PurchaseValidationResult> {
    // Fetch listing with lock using helper
    const listing = await fetchListingWithLock(client, listingId);

    // Load wallets using centralized state manager
    const { buyerWallet, sellerWallet } = await TransactionStateManager.loadWallets(
      client,
      buyerId,
      listing.seller_id
    );

    // Create validation rules using factory
    const rules = createPurchaseValidationRules({
      client,
      listing,
      buyerId,
      buyerWallet,
      sellerWallet,
    });

    // Run all validation rules
    const validation = await validateRules(rules);

    return {
      listing,
      buyerWallet,
      sellerWallet,
      isValid: validation.isValid,
      errors: validation.errors,
    };
  }

  /**
   * Check idempotency - returns existing purchase if found
   * Uses centralized idempotency handler and state manager
   */
  static async checkIdempotency(
    client: PoolClient,
    listingId: string,
    buyerId: string,
    idempotencyKey: string
  ): Promise<PurchaseTransactionResult | null> {
    const result = await handleIdempotency(client, listingId, buyerId, idempotencyKey);
    if (!result.existingResult) {
      return null;
    }
    
    // Extract result using centralized state manager
    return TransactionStateManager.extractResult(result.existingResult as TransactionState);
  }

  /**
   * Process purchase transaction (within existing transaction context)
   * Uses saga orchestrator for industry-standard transaction processing
   * Uses centralized state manager for state construction
   */
  static async processPurchaseTransaction(
    context: {
      client: PoolClient;
      listing: TransactionState['listing'];
      buyerId: string;
      sellerId: string;
      amount: number;
      idempotencyKey?: string;
    }
  ): Promise<PurchaseTransactionResult> {
    const { client, listing } = context;

    // Build initial state and execute saga
    const initialState = await this.buildInitialState(context);
    const sagaResult = await this.executeSaga(initialState);

    // Validate saga execution
    if (sagaResult.status !== SagaStatus.COMPLETED) {
      throw this.createSagaError(sagaResult);
    }

    // Extract and validate step results
    const { processCreditsResult, recordPurchaseResult } = 
      this.extractStepResults(sagaResult.results);

    // Build final state with all entities
    const finalState = await this.buildFinalState(
      client,
      listing,
      context,
      processCreditsResult,
      recordPurchaseResult
    );

    return TransactionStateManager.extractResult(finalState);
  }

  /**
   * Build initial transaction state
   */
  private static async buildInitialState(context: {
    client: PoolClient;
    listing: TransactionState['listing'];
    buyerId: string;
    sellerId: string;
    idempotencyKey?: string;
  }): Promise<TransactionState> {
    const { client, listing, buyerId, sellerId, idempotencyKey } = context;

    // Load wallets for initial state
    const { buyerWallet, sellerWallet } = await TransactionStateManager.loadWallets(
      client,
      buyerId,
      sellerId
    );

    // Build initial state using centralized state manager
    return TransactionStateManager.createBuilder(client)
      .withListing(listing)
      .withBuyer(buyerId)
      .withWallets(buyerWallet, sellerWallet)
      .withIdempotencyKey(idempotencyKey || '')
      .build();
  }

  /**
   * Execute saga with all purchase steps
   */
  private static async executeSaga(
    initialState: TransactionState
  ): Promise<import('./sagaOrchestrator').SagaExecutionResult> {
    const steps = getPurchaseTransactionSteps();
    const saga = steps.reduce(
      (builder, step) => builder.addStep(step),
      SagaBuilder.create()
    ).build(initialState);

    return saga.execute();
  }

  /**
   * Create error from saga execution result
   */
  private static createSagaError(
    sagaResult: import('./sagaOrchestrator').SagaExecutionResult
  ): Error {
    return sagaResult.error || TransactionErrorFactory.createSagaExecutionError(
      sagaResult.status,
      sagaResult.state.stepResults ? Object.keys(sagaResult.state.stepResults)[0] : undefined,
      sagaResult.compensationResults
    );
  }

  /**
   * Extract and validate step results
   */
  private static extractStepResults(results: Map<string, any>): {
    processCreditsResult: import('./transactionSteps').ProcessCreditsStepOutput;
    recordPurchaseResult: import('../types').MarketplacePurchase;
  } {
    const processCreditsResult = results.get('processCredits');
    const recordPurchaseResult = results.get('recordPurchase');

    if (!processCreditsResult || !recordPurchaseResult) {
      throw TransactionErrorFactory.createTransactionProcessingError(
        'saga_result_extraction',
        new Error('Missing required step results')
      );
    }

    return { processCreditsResult, recordPurchaseResult };
  }

  /**
   * Build final state with all entities loaded
   */
  private static async buildFinalState(
    client: PoolClient,
    listing: TransactionState['listing'],
    context: {
      buyerId: string;
      sellerId: string;
      idempotencyKey?: string;
    },
    processCreditsResult: import('./transactionSteps').ProcessCreditsStepOutput,
    recordPurchaseResult: import('../types').MarketplacePurchase
  ): Promise<TransactionState> {
    // Load transactions using centralized state manager
    const { buyerTransaction, sellerTransaction } = 
      await TransactionStateManager.loadTransactions(
        client,
        processCreditsResult.buyerTransactionId,
        processCreditsResult.sellerTransactionId
      );

    // Build complete state using centralized state manager
    return TransactionStateManager.createBuilder(client)
      .withListing(listing)
      .withBuyer(context.buyerId)
      .withWallets(
        processCreditsResult.buyerWallet,
        processCreditsResult.sellerWallet
      )
      .withTransactions(buyerTransaction, sellerTransaction)
      .withPurchase(recordPurchaseResult)
      .withIdempotencyKey(context.idempotencyKey || '')
      .buildComplete();
  }

  /**
   * Execute complete purchase flow with full transaction management
   * This is the main entry point for purchase operations
   * 
   * Features:
   * - Automatic transaction management
   * - Idempotency support
   * - Comprehensive validation
   * - Proper error handling
   * - Rollback on failure
   * - Rate limiting
   * - Fraud detection
   * - Circuit breaker protection
   * - Distributed tracing
   * - Audit logging
   * - Event publishing
   */
  static async executePurchase(
    listingId: string,
    buyerId: string,
    idempotencyKey?: string,
    options?: {
      ipAddress?: string;
      deviceFingerprint?: string;
    }
  ): Promise<PurchaseTransactionResult> {
    const startTime = Date.now();
    
    // Start tracing
    const { TracingService } = await import('./tracing');
    const traceContext = TracingService.startTrace('marketplace.purchase', {
      listingId,
      buyerId,
    });

    try {
      // Rate limiting check
      const { AdvancedRateLimiter } = await import('./rateLimiter');
      const rateLimitResult = AdvancedRateLimiter.checkUserRateLimit(
        buyerId,
        'purchase',
        { maxRequests: 50, windowMs: 60000 } // 50 purchases per minute
      );

      if (!rateLimitResult.allowed) {
        const { AuditLogger } = await import('./auditLogger');
        AuditLogger.logRateLimitHit(buyerId, 'purchase', options?.ipAddress);
        throw new BadRequestError(`Rate limit exceeded. Try again in ${Math.ceil((rateLimitResult.resetTime.getTime() - Date.now()) / 1000)} seconds.`);
      }

      // Circuit breaker protection
      const { CircuitBreakerManager } = await import('./circuitBreaker');
      const purchaseBreaker = CircuitBreakerManager.getBreaker('purchase', {
        failureThreshold: 5,
        resetTimeout: 30000,
      });

      return await purchaseBreaker.execute(async () => {
        return withTransaction(async (client) => {
          // Set isolation level for critical operations
          await client.query(`SET LOCAL TRANSACTION ISOLATION LEVEL ${TRANSACTION.ISOLATION_LEVEL}`);

          // Check idempotency first (before validation to avoid unnecessary work)
          if (idempotencyKey) {
            const existingResult = await this.checkIdempotency(client, listingId, buyerId, idempotencyKey);
            if (existingResult) {
              TracingService.endSpan(traceContext, 'ok');
              return existingResult;
            }
          }

          // Validate purchase eligibility
          const validation = await this.validatePurchase(client, listingId, buyerId);
          
          if (!validation.isValid) {
            TracingService.endSpan(traceContext, 'error');
            throw TransactionErrorFactory.createValidationError(validation.errors);
          }

          // Fraud detection
          const { FraudDetectionService } = await import('./fraudDetectionService');
          const fraudScore = await FraudDetectionService.analyzePurchase(
            { purchase: { id: 'temp', credits_spent: validation.listing.price_credits } } as any,
            buyerId,
            {
              ipAddress: options?.ipAddress,
              deviceFingerprint: options?.deviceFingerprint,
            }
          );

          const { AuditLogger } = await import('./auditLogger');
          AuditLogger.logFraudDetection(
            buyerId,
            listingId,
            fraudScore.score,
            fraudScore.risk,
            FraudDetectionService.shouldBlockTransaction(fraudScore)
          );

          if (FraudDetectionService.shouldBlockTransaction(fraudScore)) {
            TracingService.endSpan(traceContext, 'error');
            throw new BadRequestError('Transaction blocked due to fraud risk. Please contact support.');
          }

          // Create transaction context (simplified with derived values)
          const context = {
            client,
            listing: validation.listing,
            buyerId,
            sellerId: validation.listing.seller_id,
            amount: validation.listing.price_credits,
            idempotencyKey,
          };

          // Process the transaction
          const result = await this.processPurchaseTransaction(context);

          // Publish event
          const { MarketplaceEventPublisher } = await import('../events/marketplaceEventPublisher');
          MarketplaceEventPublisher.publishPurchaseCompleted(result, buyerId);

          // Track analytics
          const { AnalyticsService } = await import('./analyticsService');
          await AnalyticsService.trackPurchase(
            result.purchase.id,
            listingId,
            buyerId,
            result.sellerWallet.user_id,
            result.purchase.credits_spent
          );

          // Audit log
          const duration = Date.now() - startTime;
          AuditLogger.logPurchase(
            result.purchase.id,
            buyerId,
            result.sellerWallet.user_id,
            listingId,
            result.purchase.credits_spent,
            true,
            { duration, fraudScore: fraudScore.score }
          );

          TracingService.endSpan(traceContext, 'ok');
          return result;
        });
      });
    }).catch((error: any) => {
      TracingService.endSpan(traceContext, 'error', error);
      
      // Audit log failure
      const { AuditLogger } = await import('./auditLogger');
      AuditLogger.logPurchase(
        'failed',
        buyerId,
        '',
        listingId,
        0,
        false,
        { error: error.message }
      );
      // Handle constraint violations using helper
      handleConstraintViolation(error, {
        ux_design_purchases_unique: ERROR_MESSAGES.ALREADY_PURCHASED,
      });

      // Re-throw known errors
      if (error instanceof BadRequestError || error instanceof NotFoundError) {
        throw error;
      }

      // Log and wrap unknown errors
      logger.error('Purchase transaction failed', {
        error: error?.message,
        stack: error?.stack,
        listingId,
        buyerId,
        idempotencyKey,
      });

      throw new InternalServerError('Failed to complete purchase transaction');
    });
  }

  /**
   * Get transaction history for a user
   * Delegates to centralized TransactionService
   */
  static async getTransactionHistory(
    userId: string,
    limit: number = 25
  ): Promise<CreditTransaction[]> {
    return TransactionService.getTransactions(userId, limit);
  }

  /**
   * Get wallet balance for a user
   * Delegates to centralized WalletService
   */
  static async getWalletBalance(userId: string): Promise<number> {
    return CreditService.getBalance(userId);
  }
}

