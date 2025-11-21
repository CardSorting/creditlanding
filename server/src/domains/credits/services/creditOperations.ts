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
import { createInsufficientCreditsError } from '../utils/errorContext';
import { TRANSACTION_TYPE } from '../constants';
import type { CreditWallet, CreditTransaction } from '../types';
import { withTransaction } from '../utils/transactionHelpers';

export interface PurchaseOperationOptions {
  buyerId: string;
  sellerId: string;
  amount: number;
  listingId?: string;
  listingTitle?: string;
  description?: string;
}

export interface RefundOperationOptions {
  fromUserId: string;
  toUserId: string;
  amount: number;
  originalTransactionId?: string;
  listingId?: string;
  description?: string;
}

export interface TransferOperationOptions {
  fromUserId: string;
  toUserId: string;
  amount: number;
  description?: string;
}

/**
 * High-level credit operations facade
 * Provides convenient methods for common credit operations
 */
export class CreditOperations {
  /**
   * Process a purchase transaction (debit buyer, credit seller)
   * Automatically handles transaction management
   */
  static async processPurchase(
    options: PurchaseOperationOptions
  ): Promise<{
    buyerWallet: CreditWallet;
    sellerWallet: CreditWallet;
    buyerTransactionId: string;
    sellerTransactionId: string;
  }> {
    const { buyerId, sellerId, amount, listingId, listingTitle, description } = options;

    if (amount <= 0) {
      throw new BadRequestError('Purchase amount must be positive');
    }

    return withTransaction(async (client) => {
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

      // Check buyer balance
      const buyerBalance = await CreditService.getBalance(buyerId, client);
      if (buyerBalance < amount) {
        throw createInsufficientCreditsError(buyerId, buyerBalance, amount, 'purchase');
      }

      // Debit buyer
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
      throw error;
    });
  }

  /**
   * Process a refund transaction (reverse a purchase)
   * Automatically handles transaction management
   */
  static async processRefund(
    options: RefundOperationOptions
  ): Promise<{
    fromWallet: CreditWallet;
    toWallet: CreditWallet;
    fromTransactionId: string;
    toTransactionId: string;
  }> {
    const { fromUserId, toUserId, amount, originalTransactionId, listingId, description } = options;

    if (amount <= 0) {
      throw new BadRequestError('Refund amount must be positive');
    }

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
   */
  static async processTransfer(
    options: TransferOperationOptions
  ): Promise<{
    fromWallet: CreditWallet;
    toWallet: CreditWallet;
    fromTransactionId: string;
    toTransactionId: string;
  }> {
    const { fromUserId, toUserId, amount, description } = options;

    if (amount <= 0) {
      throw new BadRequestError('Transfer amount must be positive');
    }

    if (fromUserId === toUserId) {
      throw new BadRequestError('Cannot transfer credits to yourself');
    }

    return withTransaction(async (client) => {
      // Ensure wallets exist
      await WalletService.ensureWallet(fromUserId, client);
      await WalletService.ensureWallet(toUserId, client);

      // Check sender balance
      const fromBalance = await CreditService.getBalance(fromUserId, client);
      if (fromBalance < amount) {
        throw new BadRequestError('Insufficient credits for transfer');
      }

      // Debit sender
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
   */
  static async claimDailyCredits(userId: string): Promise<CreditWallet> {
    return withTransaction(async (client) => {
      await WalletService.ensureWallet(userId, client);
      return await CreditService.claimDailyCredits(client, userId);
    });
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

