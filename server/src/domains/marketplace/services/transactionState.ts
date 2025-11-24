/**
 * Transaction State Manager
 * 
 * Single Source of Truth for transaction state management.
 * Centralizes all transaction-related state, reducing boilerplate
 * and providing a consistent interface for transaction operations.
 * 
 * Industry Best Practices:
 * - Immutable state updates
 * - Type-safe state transitions
 * - Centralized state access
 * - Clear state lifecycle
 * - State validation
 * - State machine transitions
 */

import { PoolClient } from 'pg';
import { WalletService, TransactionService } from '../../credits';
import { TransactionErrorFactory } from './transactionErrors';
import type { 
  MarketplaceListing, 
  MarketplacePurchase, 
  CreditWallet, 
  CreditTransaction 
} from '../types';

// ============================================
// Transaction State Types
// ============================================

/**
 * Complete transaction state - single source of truth
 * Immutable state object for transaction processing
 */
export interface TransactionState {
  // Core entities
  listing: MarketplaceListing;
  buyerId: string;
  sellerId: string;
  amount: number;
  
  // Wallets
  buyerWallet: CreditWallet;
  sellerWallet: CreditWallet;
  
  // Transactions
  buyerTransaction?: CreditTransaction;
  sellerTransaction?: CreditTransaction;
  
  // Purchase record
  purchase?: MarketplacePurchase;
  
  // Metadata
  idempotencyKey?: string;
  client: PoolClient;
  
  // State tracking
  stepResults?: Record<string, any>;
}

/**
 * Partial state for building up transaction state incrementally
 */
export interface PartialTransactionState {
  listing?: MarketplaceListing;
  buyerId?: string;
  sellerId?: string;
  amount?: number;
  buyerWallet?: CreditWallet;
  sellerWallet?: CreditWallet;
  buyerTransaction?: CreditTransaction;
  sellerTransaction?: CreditTransaction;
  purchase?: MarketplacePurchase;
  idempotencyKey?: string;
  client: PoolClient;
}

/**
 * Transaction state builder for fluent state construction
 */
export class TransactionStateBuilder {
  private state: PartialTransactionState;

  constructor(client: PoolClient) {
    this.state = { client };
  }

  /**
   * Set listing and derive seller/amount
   */
  withListing(listing: MarketplaceListing): this {
    this.state.listing = listing;
    this.state.sellerId = listing.seller_id;
    this.state.amount = listing.price_credits;
    return this;
  }

  /**
   * Set buyer ID
   */
  withBuyer(buyerId: string): this {
    this.state.buyerId = buyerId;
    return this;
  }

  /**
   * Set wallets
   */
  withWallets(buyerWallet: CreditWallet, sellerWallet: CreditWallet): this {
    this.state.buyerWallet = buyerWallet;
    this.state.sellerWallet = sellerWallet;
    return this;
  }

  /**
   * Set credit transactions
   */
  withTransactions(
    buyerTransaction: CreditTransaction,
    sellerTransaction: CreditTransaction
  ): this {
    this.state.buyerTransaction = buyerTransaction;
    this.state.sellerTransaction = sellerTransaction;
    return this;
  }

  /**
   * Set purchase record
   */
  withPurchase(purchase: MarketplacePurchase): this {
    this.state.purchase = purchase;
    return this;
  }

  /**
   * Set idempotency key
   */
  withIdempotencyKey(key: string): this {
    this.state.idempotencyKey = key;
    return this;
  }

  /**
   * Build complete state (throws if incomplete)
   * Validates state completeness before returning
   */
  build(): TransactionState {
    const { 
      listing, 
      buyerId, 
      sellerId, 
      amount, 
      buyerWallet, 
      sellerWallet,
      buyerTransaction,
      sellerTransaction,
      purchase,
      idempotencyKey,
      client 
    } = this.state;

    // Validate required core fields
    if (!listing || !buyerId || !sellerId || amount === undefined) {
      throw TransactionErrorFactory.createTransactionProcessingError(
        'state_build',
        new Error('Missing required state: listing, buyerId, sellerId, amount')
      );
    }

    if (!buyerWallet || !sellerWallet) {
      throw TransactionErrorFactory.createTransactionProcessingError(
        'state_build',
        new Error('Missing required state: buyerWallet, sellerWallet')
      );
    }

    // Validate state consistency
    if (listing.seller_id !== sellerId) {
      throw TransactionErrorFactory.createTransactionProcessingError(
        'state_build',
        new Error('State inconsistency: listing.seller_id does not match sellerId')
      );
    }

    if (listing.price_credits !== amount) {
      throw TransactionErrorFactory.createTransactionProcessingError(
        'state_build',
        new Error('State inconsistency: listing.price_credits does not match amount')
      );
    }

    // Build state (transactions and purchase may be optional during construction)
    const state: TransactionState = {
      listing,
      buyerId,
      sellerId,
      amount,
      buyerWallet,
      sellerWallet,
      buyerTransaction,
      sellerTransaction,
      purchase,
      idempotencyKey,
      client,
    };

    return state;
  }

  /**
   * Build complete state with all required fields
   * Use this when you need a fully complete state
   */
  buildComplete(): TransactionState {
    const state = this.build();
    
    if (!state.buyerTransaction || !state.sellerTransaction) {
      throw TransactionErrorFactory.createTransactionProcessingError(
        'state_build_complete',
        new Error('Missing required state: buyerTransaction, sellerTransaction')
      );
    }

    if (!state.purchase) {
      throw TransactionErrorFactory.createTransactionProcessingError(
        'state_build_complete',
        new Error('Missing required state: purchase')
      );
    }

    return state;
  }

  /**
   * Build partial state (for intermediate steps)
   */
  buildPartial(): PartialTransactionState {
    return { ...this.state };
  }
}

// ============================================
// Transaction State Manager
// ============================================

/**
 * Centralized transaction state manager
 * Provides utilities for building and managing transaction state
 */
export class TransactionStateManager {
  /**
   * Create a new state builder
   */
  static createBuilder(client: PoolClient): TransactionStateBuilder {
    return new TransactionStateBuilder(client);
  }

  /**
   * Load wallets for buyer and seller
   */
  static async loadWallets(
    client: PoolClient,
    buyerId: string,
    sellerId: string
  ): Promise<{ buyerWallet: CreditWallet; sellerWallet: CreditWallet }> {
    const [buyerWallet, sellerWallet] = await Promise.all([
      WalletService.ensureWallet(buyerId, client),
      WalletService.ensureWallet(sellerId, client),
    ]);

    return { buyerWallet, sellerWallet };
  }

  /**
   * Load transactions by IDs
   */
  static async loadTransactions(
    client: PoolClient,
    buyerTransactionId: string,
    sellerTransactionId: string
  ): Promise<{ buyerTransaction: CreditTransaction; sellerTransaction: CreditTransaction }> {
    const [buyerTxResult, sellerTxResult] = await Promise.all([
      client.query<CreditTransaction>(
        `SELECT * FROM credit_transactions WHERE id = $1`,
        [buyerTransactionId]
      ),
      client.query<CreditTransaction>(
        `SELECT * FROM credit_transactions WHERE id = $1`,
        [sellerTransactionId]
      ),
    ]);

    const buyerTx = buyerTxResult.rows[0];
    const sellerTx = sellerTxResult.rows[0];

    if (!buyerTx || !sellerTx) {
      throw TransactionErrorFactory.createTransactionNotFoundError(
        !buyerTx ? buyerTransactionId : sellerTransactionId
      );
    }

    return {
      buyerTransaction: buyerTx,
      sellerTransaction: sellerTx,
    };
  }

  /**
   * Build complete state from purchase record
   * Used for idempotency checks
   */
  static async buildStateFromPurchase(
    client: PoolClient,
    purchase: MarketplacePurchase,
    listing: MarketplaceListing
  ): Promise<TransactionState> {
    const { buyerWallet, sellerWallet } = await this.loadWallets(
      client,
      purchase.buyer_id,
      purchase.seller_id
    );

    // Fetch transactions by listing ID
    const transactionsResult = await client.query<CreditTransaction>(
      `SELECT * FROM credit_transactions 
       WHERE related_listing_id = $1 
       ORDER BY created_at DESC`,
      [listing.id]
    );

    const buyerTransaction = transactionsResult.rows.find(
      tx => tx.user_id === purchase.buyer_id && tx.type === 'purchase_debit'
    );
    const sellerTransaction = transactionsResult.rows.find(
      tx => tx.user_id === purchase.seller_id && tx.type === 'sale_credit'
    );

    if (!buyerTransaction || !sellerTransaction) {
      throw TransactionErrorFactory.createTransactionProcessingError(
        'buildStateFromPurchase',
        new Error(`Transaction records not found for purchase ${purchase.id}`)
      );
    }

    return {
      listing,
      buyerId: purchase.buyer_id,
      sellerId: purchase.seller_id,
      amount: purchase.credits_spent,
      buyerWallet,
      sellerWallet,
      buyerTransaction,
      sellerTransaction,
      purchase,
      idempotencyKey: purchase.idempotency_key ?? undefined,
      client,
    };
  }

  /**
   * Extract result from state (for API responses)
   * Validates state completeness before extraction
   */
  static extractResult(state: TransactionState): {
    purchase: MarketplacePurchase;
    buyerWallet: CreditWallet;
    sellerWallet: CreditWallet;
    buyerTransaction: CreditTransaction;
    sellerTransaction: CreditTransaction;
  } {
    if (!state.purchase) {
      throw TransactionErrorFactory.createTransactionProcessingError(
        'extract_result',
        new Error('Cannot extract result: purchase is missing')
      );
    }

    if (!state.buyerTransaction || !state.sellerTransaction) {
      throw TransactionErrorFactory.createTransactionProcessingError(
        'extract_result',
        new Error('Cannot extract result: transactions are missing')
      );
    }

    return {
      purchase: state.purchase,
      buyerWallet: state.buyerWallet,
      sellerWallet: state.sellerWallet,
      buyerTransaction: state.buyerTransaction,
      sellerTransaction: state.sellerTransaction,
    };
  }

  /**
   * Create immutable state update
   * Returns new state object with updated fields
   */
  static updateState<T extends Partial<TransactionState>>(
    currentState: TransactionState,
    updates: T
  ): TransactionState {
    return {
      ...currentState,
      ...updates,
      // Ensure immutability of nested objects
      listing: updates.listing || currentState.listing,
      buyerWallet: updates.buyerWallet || currentState.buyerWallet,
      sellerWallet: updates.sellerWallet || currentState.sellerWallet,
      buyerTransaction: updates.buyerTransaction || currentState.buyerTransaction,
      sellerTransaction: updates.sellerTransaction || currentState.sellerTransaction,
      purchase: updates.purchase || currentState.purchase,
    };
  }

  /**
   * Validate state completeness
   */
  static validateState(state: TransactionState, requireComplete: boolean = false): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    // Core validation
    if (!state.listing) errors.push('Missing listing');
    if (!state.buyerId) errors.push('Missing buyerId');
    if (!state.sellerId) errors.push('Missing sellerId');
    if (state.amount === undefined || state.amount <= 0) {
      errors.push('Invalid amount');
    }

    // Wallet validation
    if (!state.buyerWallet) errors.push('Missing buyerWallet');
    if (!state.sellerWallet) errors.push('Missing sellerWallet');

    // Complete state validation
    if (requireComplete) {
      if (!state.buyerTransaction) errors.push('Missing buyerTransaction');
      if (!state.sellerTransaction) errors.push('Missing sellerTransaction');
      if (!state.purchase) errors.push('Missing purchase');
    }

    // Consistency validation
    if (state.listing && state.sellerId && state.listing.seller_id !== state.sellerId) {
      errors.push('State inconsistency: listing.seller_id does not match sellerId');
    }

    if (state.listing && state.amount !== undefined && state.listing.price_credits !== state.amount) {
      errors.push('State inconsistency: listing.price_credits does not match amount');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

