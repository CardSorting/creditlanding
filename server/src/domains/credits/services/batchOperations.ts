/**
 * Batch Operations Service
 * Process multiple credit operations efficiently
 * Reduces friction for bulk operations
 */

import { PoolClient } from 'pg';
import { BadRequestError } from '../../../shared/errors';
import { CreditService } from './creditService';
import { WalletService } from './walletService';
import { TransactionService } from './transactionService';
import { TRANSACTION_TYPE } from '../constants';
import type { CreditWallet } from '../types';
import { withTransaction } from '../utils/transactionHelpers';
import type { BatchOperationResult } from '../types/operationResults';

export interface BatchOperation {
  id: string;
  type: 'grant' | 'purchase' | 'transfer' | 'refund';
  options: any;
  idempotencyKey?: string;
}

/**
 * Batch credit operations service
 * Processes multiple operations in a single transaction
 */
export class BatchOperations {
  /**
   * Process multiple credit operations in a single transaction
   * All operations succeed or all fail (atomic)
   */
  static async processBatch(
    operations: BatchOperation[]
  ): Promise<BatchOperationResult> {
    if (!operations || operations.length === 0) {
      throw new BadRequestError('No operations provided');
    }

    const successful: Array<{ operationId: string; result: any }> = [];
    const failed: Array<{ operationId: string; error: string }> = [];

    return withTransaction(async (client) => {
      // FIXED: Fail fast - stop processing on first failure
      // This prevents wasting resources processing operations that will be rolled back
      for (const operation of operations) {
        try {
          let result: any;

          switch (operation.type) {
            case 'grant':
              result = await this.processGrant(client, operation.options);
              break;
            case 'purchase':
              result = await this.processPurchase(client, operation.options);
              break;
            case 'transfer':
              result = await this.processTransfer(client, operation.options);
              break;
            case 'refund':
              result = await this.processRefund(client, operation.options);
              break;
            default:
              throw new BadRequestError(`Unknown operation type: ${operation.type}`);
          }

          successful.push({
            operationId: operation.id,
            result,
          });
        } catch (error: any) {
          // Fail fast - stop processing and rollback
          // Preserve error context for debugging
          const errorContext = {
            operationId: operation.id,
            operationType: operation.type,
            error: error.message || 'Unknown error',
            errorStack: error.stack,
            errorName: error.name,
          };
          
          failed.push({
            operationId: operation.id,
            error: error.message || 'Unknown error',
          });
          
          // Throw immediately to rollback transaction
          // Include operation details in error message for better debugging
          const errorMessage = `Batch operation failed at operation ${operation.id} (${operation.type}): ${error.message || 'Unknown error'}`;
          const batchError = new BadRequestError(errorMessage);
          // Attach context to error object for debugging
          (batchError as any).context = errorContext;
          throw batchError;
        }
      }

      // All operations succeeded
      return {
        successful,
        failed,
        total: operations.length,
        successCount: successful.length,
        failureCount: failed.length,
      };
    });
  }

  /**
   * Process grant operation within batch
   */
  private static async processGrant(
    client: PoolClient,
    options: { userId: string; amount: number; description?: string }
  ): Promise<CreditWallet> {
    await WalletService.ensureWallet(options.userId, client);
    const { wallet } = await CreditService.adjustBalanceWithTransaction(
      client,
      options.userId,
      options.amount,
      {
        type: TRANSACTION_TYPE.CREDIT_GRANT,
        description: options.description || `Batch grant: ${options.amount} credits`,
      }
    );
    return wallet;
  }

  /**
   * Process purchase operation within batch
   */
  private static async processPurchase(
    client: PoolClient,
    options: {
      buyerId: string;
      sellerId: string;
      amount: number;
      listingId?: string;
      listingTitle?: string;
    }
  ): Promise<{ buyerWallet: CreditWallet; sellerWallet: CreditWallet }> {
    await WalletService.ensureWallet(options.buyerId, client);
    await WalletService.ensureWallet(options.sellerId, client);

    const buyerBalance = await CreditService.getBalance(options.buyerId, client);
    if (buyerBalance < options.amount) {
      throw new BadRequestError('Insufficient credits for purchase');
    }

    const { wallet: buyerWallet } = await CreditService.adjustBalanceWithTransaction(
      client,
      options.buyerId,
      -options.amount,
      {
        type: TRANSACTION_TYPE.PURCHASE_DEBIT,
        description: `Purchased ${options.listingTitle || 'item'} for ${options.amount} credits`,
        relatedListingId: options.listingId || null,
        counterpartyId: options.sellerId,
      }
    );

    const { wallet: sellerWallet } = await CreditService.adjustBalanceWithTransaction(
      client,
      options.sellerId,
      options.amount,
      {
        type: TRANSACTION_TYPE.SALE_CREDIT,
        description: `Sold ${options.listingTitle || 'item'} for ${options.amount} credits`,
        relatedListingId: options.listingId || null,
        counterpartyId: options.buyerId,
      }
    );

    return { buyerWallet, sellerWallet };
  }

  /**
   * Process transfer operation within batch
   */
  private static async processTransfer(
    client: PoolClient,
    options: { fromUserId: string; toUserId: string; amount: number; description?: string }
  ): Promise<{ fromWallet: CreditWallet; toWallet: CreditWallet }> {
    await WalletService.ensureWallet(options.fromUserId, client);
    await WalletService.ensureWallet(options.toUserId, client);

    const fromBalance = await CreditService.getBalance(options.fromUserId, client);
    if (fromBalance < options.amount) {
      throw new BadRequestError('Insufficient credits for transfer');
    }

    const { wallet: fromWallet } = await CreditService.adjustBalanceWithTransaction(
      client,
      options.fromUserId,
      -options.amount,
      {
        type: TRANSACTION_TYPE.PURCHASE_DEBIT,
        description: options.description || `Transferred ${options.amount} credits`,
        counterpartyId: options.toUserId,
      }
    );

    const { wallet: toWallet } = await CreditService.adjustBalanceWithTransaction(
      client,
      options.toUserId,
      options.amount,
      {
        type: TRANSACTION_TYPE.CREDIT_GRANT,
        description: options.description || `Received ${options.amount} credits transfer`,
        counterpartyId: options.fromUserId,
      }
    );

    return { fromWallet, toWallet };
  }

  /**
   * Process refund operation within batch
   */
  private static async processRefund(
    client: PoolClient,
    options: {
      fromUserId: string;
      toUserId: string;
      amount: number;
      listingId?: string;
      description?: string;
    }
  ): Promise<{ fromWallet: CreditWallet; toWallet: CreditWallet }> {
    await WalletService.ensureWallet(options.fromUserId, client);
    await WalletService.ensureWallet(options.toUserId, client);

    const fromBalance = await CreditService.getBalance(options.fromUserId, client);
    if (fromBalance < options.amount) {
      throw new BadRequestError('Insufficient credits for refund');
    }

    const { wallet: fromWallet } = await CreditService.adjustBalanceWithTransaction(
      client,
      options.fromUserId,
      -options.amount,
      {
        type: TRANSACTION_TYPE.REFUND,
        description: options.description || `Refund of ${options.amount} credits`,
        relatedListingId: options.listingId || null,
        counterpartyId: options.toUserId,
      }
    );

    const { wallet: toWallet } = await CreditService.adjustBalanceWithTransaction(
      client,
      options.toUserId,
      options.amount,
      {
        type: TRANSACTION_TYPE.REFUND,
        description: options.description || `Refund received: ${options.amount} credits`,
        relatedListingId: options.listingId || null,
        counterpartyId: options.fromUserId,
      }
    );

    return { fromWallet, toWallet };
  }
}


