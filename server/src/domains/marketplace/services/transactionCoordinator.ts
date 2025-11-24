/**
 * Marketplace Transaction Coordinator
 * 
 * Single Source of Truth for all marketplace transaction operations
 * 
 * This service coordinates complex marketplace transactions using:
 * - Centralized Credits Domain services (single source of truth)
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
 */

import { PoolClient } from 'pg';
import { BadRequestError, InternalServerError, NotFoundError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { 
  CreditService, 
  WalletService, 
  TransactionService,
  withTransaction 
} from '../../credits';
import { ERROR_MESSAGES, TRANSACTION } from '../constants';
import type { MarketplaceListing, MarketplacePurchase, CreditWallet, CreditTransaction } from '../types';
import {
  fetchListingWithLock,
  validateRules,
  createPurchaseValidationError,
  handleConstraintViolation,
} from './transactionHelpers';
import { createPurchaseValidationRules } from './validationRules';
import { handleIdempotency } from './idempotencyHandler';
import {
  processCreditsStep,
  recordPurchaseStep,
  updateStockStep,
  createOwnershipTokenStep,
  executeTransactionSteps,
} from './transactionSteps';

// ============================================
// Transaction Result Types
// ============================================

export interface PurchaseTransactionResult {
  purchase: MarketplacePurchase;
  buyerWallet: CreditWallet;
  sellerWallet: CreditWallet;
  buyerTransaction: CreditTransaction;
  sellerTransaction: CreditTransaction;
}

export interface TransactionContext {
  client: PoolClient;
  listing: MarketplaceListing;
  buyerId: string;
  sellerId: string;
  amount: number;
  idempotencyKey?: string;
}

// ============================================
// Validation Result Types
// ============================================

export interface PurchaseValidationResult {
  listing: MarketplaceListing;
  buyerWallet: CreditWallet;
  sellerWallet: CreditWallet;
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
   */
  static async validatePurchase(
    client: PoolClient,
    listingId: string,
    buyerId: string
  ): Promise<PurchaseValidationResult> {
    // Fetch listing with lock using helper
    const listing = await fetchListingWithLock(client, listingId);

    // Ensure wallets exist
    const buyerWallet = await WalletService.ensureWallet(buyerId, client);
    const sellerWallet = await WalletService.ensureWallet(listing.seller_id, client);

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
   * Uses centralized idempotency handler
   */
  static async checkIdempotency(
    client: PoolClient,
    listingId: string,
    buyerId: string,
    idempotencyKey: string
  ): Promise<PurchaseTransactionResult | null> {
    const result = await handleIdempotency(client, listingId, buyerId, idempotencyKey);
    return result.existingResult || null;
  }

  /**
   * Process purchase transaction (within existing transaction context)
   * Uses step-based processing for clear, maintainable transaction flow
   */
  static async processPurchaseTransaction(
    context: TransactionContext
  ): Promise<PurchaseTransactionResult> {
    const { client, listing } = context;

    // Define transaction steps
    const steps = [
      processCreditsStep,
      recordPurchaseStep,
      updateStockStep,
      createOwnershipTokenStep,
    ];

    // Execute steps sequentially with automatic rollback on failure
    const { context: stepContext } = await executeTransactionSteps(steps, context);

    // Fetch transaction records for return value
    const buyerTransaction = await this.getTransactionById(
      client,
      stepContext.processCredits.buyerTransactionId
    );
    const sellerTransaction = await this.getTransactionById(
      client,
      stepContext.processCredits.sellerTransactionId
    );

    if (!buyerTransaction || !sellerTransaction) {
      throw new InternalServerError('Failed to fetch transaction records');
    }

    return {
      purchase: stepContext.recordPurchase,
      buyerWallet: stepContext.processCredits.buyerWallet,
      sellerWallet: stepContext.processCredits.sellerWallet,
      buyerTransaction,
      sellerTransaction,
    };
  }

  /**
   * Get transaction by ID (helper method)
   */
  private static async getTransactionById(
    client: PoolClient,
    transactionId: string
  ): Promise<CreditTransaction | null> {
    const result = await client.query<CreditTransaction>(
      `SELECT * FROM credit_transactions WHERE id = $1`,
      [transactionId]
    );
    return result.rows[0] || null;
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
   */
  static async executePurchase(
    listingId: string,
    buyerId: string,
    idempotencyKey?: string
  ): Promise<PurchaseTransactionResult> {
    return withTransaction(async (client) => {
      // Set isolation level for critical operations
      await client.query(`SET LOCAL TRANSACTION ISOLATION LEVEL ${TRANSACTION.ISOLATION_LEVEL}`);

      // Check idempotency first (before validation to avoid unnecessary work)
      if (idempotencyKey) {
        const existingResult = await this.checkIdempotency(client, listingId, buyerId, idempotencyKey);
        if (existingResult) {
          return existingResult;
        }
      }

      // Validate purchase eligibility
      const validation = await this.validatePurchase(client, listingId, buyerId);
      
      if (!validation.isValid) {
        throw createPurchaseValidationError(validation.errors);
      }

      // Create transaction context
      const context: TransactionContext = {
        client,
        listing: validation.listing,
        buyerId,
        sellerId: validation.listing.seller_id,
        amount: validation.listing.price_credits,
        idempotencyKey,
      };

      // Process the transaction
      return await this.processPurchaseTransaction(context);
    }).catch((error: any) => {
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

