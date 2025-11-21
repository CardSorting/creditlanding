/**
 * Purchase Operations Service
 * 
 * Specialized service for purchase-related credit operations
 * Provides convenience methods that work within existing transactions
 * 
 * Use this when you need to process purchases within an existing transaction context
 */

import { PoolClient } from 'pg';
import { BadRequestError } from '../../../shared/errors';
import { CreditService } from './creditService';
import { WalletService } from './walletService';
import { TRANSACTION_TYPE } from '../constants';
import type { CreditWallet } from '../types';

export interface PurchaseCreditOperationOptions {
  buyerId: string;
  sellerId: string;
  amount: number;
  listingId?: string;
  listingTitle?: string;
  description?: string;
}

/**
 * Purchase-specific credit operations
 * Designed to work within existing transactions (e.g., marketplace purchase flow)
 */
export class PurchaseOperations {
  /**
   * Process purchase credit operations within an existing transaction
   * Use this when you're already in a transaction context
   */
  static async processPurchaseCredits(
    client: PoolClient,
    options: PurchaseCreditOperationOptions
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

    // Ensure wallets exist
    await WalletService.ensureWallet(buyerId, client);
    await WalletService.ensureWallet(sellerId, client);

    // Check buyer balance
    const buyerBalance = await CreditService.getBalance(buyerId, client);
    if (buyerBalance < amount) {
      throw new BadRequestError('Insufficient credits for purchase');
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

    return {
      buyerWallet,
      sellerWallet,
      buyerTransactionId,
      sellerTransactionId,
    };
  }
}

