/**
 * Credit Operations Service
 * 
 * High-level facade for common credit operations
 * Reduces friction by providing convenient methods for common use cases
 * 
 * This service wraps lower-level services to provide:
 * - Simplified API for common operations
 * - Automatic transaction management
 * - Consistent error handling
 * - Better developer experience
 */

import { PoolClient } from 'pg';
import { BadRequestError } from '../../../shared/errors';
import { CreditService } from './creditService';
import { WalletService } from './walletService';
import { TransactionService } from './transactionService';
import { OperationPolicies } from './operationPolicies';
import { OperationHooksService } from './operationHooks';
import { IdempotencyService } from './idempotencyService';
import { RateLimiter } from './rateLimiter';
import { createInsufficientCreditsError } from '../utils/errorContext';
import { TRANSACTION_TYPE } from '../constants';
import type { CreditWallet, CreditTransaction } from '../types';
import { withTransaction } from '../utils/transactionHelpers';
import { creditLogger } from '../utils/logger';
import { measureOperation } from '../utils/metrics';

export interface PurchaseOperationOptions {
  buyerId: string;
  sellerId: string;
  amount: number;
  listingId?: string;
  listingTitle?: string;
  description?: string;
  idempotencyKey?: string;
}

export interface RefundOperationOptions {
  fromUserId: string;
  toUserId: string;
  amount: number;
  originalTransactionId?: string;
  listingId?: string;
  description?: string;
  idempotencyKey?: string;
}

export interface TransferOperationOptions {
  fromUserId: string;
  toUserId: string;
  amount: number;
  description?: string;
  idempotencyKey?: string;
}

/**
 * High-level credit operations facade
 * Provides convenient methods for common credit operations
 */
export class CreditOperations {
  /**
   * Process a purchase transaction (debit buyer, credit seller)
   * Automatically handles transaction management
   * 
   * IMPROVED: Added idempotency support for safe retries
   */
  static async processPurchase(
    options: PurchaseOperationOptions
  ): Promise<{
    buyerWallet: CreditWallet;
    sellerWallet: CreditWallet;
    buyerTransactionId: string;
    sellerTransactionId: string;
  }> {
    const { buyerId, sellerId, amount, idempotencyKey } = options;
    // Destructured but unused: listingId, listingTitle, description - kept for future use

    if (amount <= 0) {
      throw new BadRequestError('Purchase amount must be positive');
    }

    // Check idempotency if key provided
    if (idempotencyKey) {
      return withTransaction(async (client) => {
        return IdempotencyService.executeWithIdempotency(
          idempotencyKey,
          'purchase',
          buyerId,
          () => this.processPurchaseInternal(options),
          client
        );
      });
    }

    return this.processPurchaseInternal(options);
  }

  /**
   * Internal purchase processing (without idempotency check)
   */
  private static async processPurchaseInternal(
    options: PurchaseOperationOptions
  ): Promise<{
    buyerWallet: CreditWallet;
    sellerWallet: CreditWallet;
    buyerTransactionId: string;
    sellerTransactionId: string;
  }> {
    const { buyerId, sellerId, amount, listingId, listingTitle, description } = options;

    return measureOperation('purchase', async () => {
      creditLogger.operationStart('purchase', { buyerId, sellerId, amount, listingId });

      return await withTransaction(async (client) => {
      // Check rate limit
      const rateLimit = OperationPolicies.getRateLimit('purchase');
      if (rateLimit) {
        await RateLimiter.enforceRateLimit(
          buyerId,
          TRANSACTION_TYPE.PURCHASE_DEBIT,
          rateLimit,
          client
        );
      }

      // Ensure wallets exist
      await WalletService.ensureWallet(buyerId, client);
      await WalletService.ensureWallet(sellerId, client);

      // Execute pre-operation hooks
      await OperationHooksService.executePreHooks('purchase', {
        operation: 'purchase',
        buyerId,
        sellerId,
        amount,
        listingId,
      });

      // Validate against policies
      const policyCheck = OperationPolicies.validateAmount('purchase', amount);
      if (!policyCheck.valid) {
        throw new BadRequestError(policyCheck.error!);
      }

      const userCheck = OperationPolicies.isUserAllowed('purchase', buyerId);
      if (!userCheck.allowed) {
        throw new BadRequestError(userCheck.reason!);
      }

      // Check buyer balance (pre-check for early validation)
      // Note: Final balance check happens atomically in adjustBalance WHERE clause
      const buyerBalance = await CreditService.getBalance(buyerId, client);
      if (buyerBalance < amount) {
        throw createInsufficientCreditsError(buyerId, buyerBalance, amount, 'purchase');
      }

      // Debit buyer
      // The adjustBalance method now includes balance constraint in WHERE clause
      // This prevents race conditions where balance changes between check and adjustment
      const { wallet: buyerWallet, transactionId: buyerTransactionId } = 
        await CreditService.adjustBalanceWithTransaction(
          client,
          buyerId,
          -amount,
          {
            type: TRANSACTION_TYPE.PURCHASE_DEBIT,
            description: description || `Purchased ${listingTitle || 'item'} for ${amount} credits`,
            relatedListingId: listingId || null,
            counterpartyId: sellerId,
          }
        );

      // Credit seller
      const { wallet: sellerWallet, transactionId: sellerTransactionId } = 
        await CreditService.adjustBalanceWithTransaction(
          client,
          sellerId,
          amount,
          {
            type: TRANSACTION_TYPE.SALE_CREDIT,
            description: description || `Sold ${listingTitle || 'item'} for ${amount} credits`,
            relatedListingId: listingId || null,
            counterpartyId: buyerId,
          }
        );

      const result = {
        buyerWallet,
        sellerWallet,
        buyerTransactionId,
        sellerTransactionId,
      };

        // Execute post-operation hooks
        await OperationHooksService.executePostHooks('purchase', {
          operation: 'purchase',
          buyerId,
          sellerId,
          amount,
          listingId,
        }, result);

        creditLogger.operationSuccess('purchase', {
          buyerId,
          sellerId,
          amount,
          buyerTransactionId,
          sellerTransactionId,
        });

        return result;
      }).catch(async (error) => {
        // Execute error hooks
        await OperationHooksService.executeErrorHooks('purchase', {
          operation: 'purchase',
          buyerId,
          sellerId,
          amount,
          listingId,
        }, error);
        
        creditLogger.operationFailure('purchase', error, {
          buyerId,
          sellerId,
          amount,
          listingId,
        });
        
        throw error;
      });
    }, { userId: buyerId, amount });
  }

  /**
   * Process a refund transaction (reverse a purchase)
   * Automatically handles transaction management
   * 
   * IMPROVED: Added idempotency support for safe retries
   */
  static async processRefund(
    options: RefundOperationOptions
  ): Promise<{
    fromWallet: CreditWallet;
    toWallet: CreditWallet;
    fromTransactionId: string;
    toTransactionId: string;
  }> {
    const { fromUserId, amount, idempotencyKey } = options;
    // Destructured but unused: toUserId, originalTransactionId, listingId, description - passed to processRefundInternal

    if (amount <= 0) {
      throw new BadRequestError('Refund amount must be positive');
    }

    // Check idempotency if key provided
    if (idempotencyKey) {
      return withTransaction(async (client) => {
        return IdempotencyService.executeWithIdempotency(
          idempotencyKey,
          'refund',
          fromUserId,
          () => this.processRefundInternal(options),
          client
        );
      });
    }

    return this.processRefundInternal(options);
  }

  /**
   * Internal refund processing (without idempotency check)
   */
  private static async processRefundInternal(
    options: RefundOperationOptions
  ): Promise<{
    fromWallet: CreditWallet;
    toWallet: CreditWallet;
    fromTransactionId: string;
    toTransactionId: string;
  }> {
    const { fromUserId, toUserId, amount, originalTransactionId, listingId, description } = options;

    return withTransaction(async (client) => {
      // Ensure wallets exist
      await WalletService.ensureWallet(fromUserId, client);
      await WalletService.ensureWallet(toUserId, client);

      // Check refunder balance
      const fromBalance = await CreditService.getBalance(fromUserId, client);
      if (fromBalance < amount) {
        throw new BadRequestError('Insufficient credits for refund');
      }

      // Debit refunder (seller)
      const { wallet: fromWallet, transactionId: fromTransactionId } = 
        await CreditService.adjustBalanceWithTransaction(
          client,
          fromUserId,
          -amount,
          {
            type: TRANSACTION_TYPE.REFUND,
            description: description || `Refund of ${amount} credits`,
            relatedListingId: listingId || null,
            counterpartyId: toUserId,
          }
        );

      // Credit refundee (buyer)
      const { wallet: toWallet, transactionId: toTransactionId } = 
        await CreditService.adjustBalanceWithTransaction(
          client,
          toUserId,
          amount,
          {
            type: TRANSACTION_TYPE.REFUND,
            description: description || `Refund received: ${amount} credits`,
            relatedListingId: listingId || null,
            counterpartyId: fromUserId,
          }
        );

      return {
        fromWallet,
        toWallet,
        fromTransactionId,
        toTransactionId,
      };
    });
  }

  /**
   * Process a credit transfer between users
   * Automatically handles transaction management
   * 
   * IMPROVED: Added idempotency support for safe retries
   */
  static async processTransfer(
    options: TransferOperationOptions
  ): Promise<{
    fromWallet: CreditWallet;
    toWallet: CreditWallet;
    fromTransactionId: string;
    toTransactionId: string;
  }> {
    const { fromUserId, toUserId, amount, description, idempotencyKey } = options;

    if (amount <= 0) {
      throw new BadRequestError('Transfer amount must be positive');
    }

    if (fromUserId === toUserId) {
      throw new BadRequestError('Cannot transfer credits to yourself');
    }

    // Check idempotency if key provided
    if (idempotencyKey) {
      return withTransaction(async (client) => {
        return IdempotencyService.executeWithIdempotency(
          idempotencyKey,
          'transfer',
          fromUserId,
          () => this.processTransferInternal(options),
          client
        );
      });
    }

    return this.processTransferInternal(options);
  }

  /**
   * Internal transfer processing (without idempotency check)
   */
  private static async processTransferInternal(
    options: TransferOperationOptions
  ): Promise<{
    fromWallet: CreditWallet;
    toWallet: CreditWallet;
    fromTransactionId: string;
    toTransactionId: string;
  }> {
    const { fromUserId, toUserId, amount, description } = options;

    return withTransaction(async (client) => {
      // Ensure wallets exist
      await WalletService.ensureWallet(fromUserId, client);
      await WalletService.ensureWallet(toUserId, client);

      // Check sender balance (pre-check for early validation)
      // Note: Final balance check happens atomically in adjustBalance WHERE clause
      const fromBalance = await CreditService.getBalance(fromUserId, client);
      if (fromBalance < amount) {
        throw new BadRequestError(`Insufficient credits for transfer. Balance: ${fromBalance}, Required: ${amount}`);
      }

      // Debit sender
      // The adjustBalance method now includes balance constraint in WHERE clause
      // This prevents race conditions where balance changes between check and adjustment
      const { wallet: fromWallet, transactionId: fromTransactionId } = 
        await CreditService.adjustBalanceWithTransaction(
          client,
          fromUserId,
          -amount,
          {
            type: TRANSACTION_TYPE.PURCHASE_DEBIT, // Using purchase_debit for transfers
            description: description || `Transferred ${amount} credits to user`,
            counterpartyId: toUserId,
          }
        );

      // Credit receiver
      const { wallet: toWallet, transactionId: toTransactionId } = 
        await CreditService.adjustBalanceWithTransaction(
          client,
          toUserId,
          amount,
          {
            type: TRANSACTION_TYPE.CREDIT_GRANT, // Using credit_grant for transfers received
            description: description || `Received ${amount} credits transfer`,
            counterpartyId: fromUserId,
          }
        );

      return {
        fromWallet,
        toWallet,
        fromTransactionId,
        toTransactionId,
      };
    });
  }

  /**
   * Grant credits to a user (admin operation)
   * Automatically handles transaction management
   */
  static async grantCredits(
    userId: string,
    amount: number,
    description?: string
  ): Promise<CreditWallet> {
    if (amount <= 0) {
      throw new BadRequestError('Grant amount must be positive');
    }

    return withTransaction(async (client) => {
      await WalletService.ensureWallet(userId, client);

      const { wallet } = await CreditService.adjustBalanceWithTransaction(
        client,
        userId,
        amount,
        {
          type: TRANSACTION_TYPE.CREDIT_GRANT,
          description: description || `Granted ${amount} credits`,
        }
      );
      return wallet;
    });
  }

  /**
   * Claim daily credits with automatic transaction management
   * 
   * IMPROVED: Added idempotency support to prevent duplicate claims on retry
   * IMPROVED: Added rate limiting and logging
   */
  static async claimDailyCredits(userId: string, idempotencyKey?: string): Promise<CreditWallet> {
    // Generate idempotency key if not provided (prevents duplicate claims on retry)
    const key = idempotencyKey || IdempotencyService.generateKey();
    
    return measureOperation('claim_daily_credits', async () => {
      creditLogger.operationStart('claim_daily_credits', { userId });

      return withTransaction(async (client) => {
        // Check rate limit for claims
        const rateLimit = OperationPolicies.getRateLimit('claim');
        if (rateLimit) {
          await RateLimiter.enforceRateLimit(
            userId,
            TRANSACTION_TYPE.CREDIT_GRANT,
            rateLimit,
            client
          );
        }

        return IdempotencyService.executeWithIdempotency(
          key,
          'claim',
          userId,
          async () => {
            await WalletService.ensureWallet(userId, client);
            const wallet = await CreditService.claimDailyCredits(client, userId);
            
            creditLogger.operationSuccess('claim_daily_credits', {
              userId,
              balance: wallet.balance,
            });
            
            return wallet;
          },
          client
        );
      }).catch((error) => {
        creditLogger.operationFailure('claim_daily_credits', error, { userId });
        throw error;
      });
    }, { userId });
  }

  /**
   * Get wallet summary with automatic transaction management
   */
  static async getWalletSummary(
    userId: string,
    options: {
      transactionLimit?: number;
      includePurchases?: boolean;
    } = {}
  ) {
    return WalletService.getWalletSummary(userId, options);
  }

  /**
   * Get balance (read-only, no transaction needed)
   */
  static async getBalance(userId: string): Promise<number> {
    return CreditService.getBalance(userId);
  }

  /**
   * Get transactions with filters (read-only)
   */
  static async getTransactions(
    userId: string,
    filters: {
      limit?: number;
      offset?: number;
      type?: typeof TRANSACTION_TYPE[keyof typeof TRANSACTION_TYPE];
      startDate?: Date;
      endDate?: Date;
    } = {}
  ): Promise<CreditTransaction[]> {
    return TransactionService.getTransactionsWithFilters(userId, filters);
  }
}

