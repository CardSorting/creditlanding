/**
 * Double-Entry Bookkeeping System
 * 
 * Implements true double-entry bookkeeping where every transaction
 * must balance (total debits = total credits).
 * 
 * Based on accounting principles where:
 * - Debits increase assets/expenses, decrease liabilities/revenue
 * - Credits decrease assets/expenses, increase liabilities/revenue
 * 
 * For credit wallets:
 * - Debit = money leaving (purchase, transfer out)
 * - Credit = money entering (grant, sale, transfer in)
 */

import { BadRequestError } from '../../../shared/errors';
import { v4 as uuidv4 } from 'uuid';

/**
 * Ledger entry representing a single side of a transaction
 */
export interface LedgerEntry {
  /** Account ID (user ID for credit wallets) */
  accountId: string;
  
  /** Debit amount (positive number, or 0) */
  debit: number;
  
  /** Credit amount (positive number, or 0) */
  credit: number;
  
  /** Transaction description */
  description?: string;
  
  /** Related transaction ID */
  transactionId?: string;
  
  /** Related listing ID (for purchases) */
  relatedListingId?: string;
  
  /** Counterparty account ID */
  counterpartyId?: string;
}

/**
 * Double-entry transaction
 * Must have balanced entries (total debits = total credits)
 */
export interface DoubleEntryTransaction {
  /** Unique transaction ID */
  id: string;
  
  /** Transaction timestamp */
  timestamp: Date;
  
  /** Transaction description */
  description: string;
  
  /** Ledger entries (must balance) */
  entries: LedgerEntry[];
  
  /** Transaction type */
  type: 'purchase' | 'transfer' | 'grant' | 'refund' | 'claim';
}

/**
 * Unbalanced transaction error
 */
export class UnbalancedTransactionError extends BadRequestError {
  constructor(
    public readonly totalDebits: number,
    public readonly totalCredits: number
  ) {
    super(
      `Unbalanced transaction: Debits (${totalDebits}) must equal Credits (${totalCredits})`
    );
    this.name = 'UnbalancedTransactionError';
  }
}

/**
 * Double-Entry Bookkeeper
 * 
 * Ensures all transactions follow double-entry bookkeeping principles
 */
export class DoubleEntryBookkeeper {
  /**
   * Record a double-entry transaction
   * Validates that debits equal credits
   */
  static validateTransaction(transaction: DoubleEntryTransaction): void {
    const totalDebits = transaction.entries.reduce(
      (sum, entry) => sum + entry.debit,
      0
    );
    
    const totalCredits = transaction.entries.reduce(
      (sum, entry) => sum + entry.credit,
      0
    );

    // Validate: debits must equal credits
    if (totalDebits !== totalCredits) {
      throw new UnbalancedTransactionError(totalDebits, totalCredits);
    }

    // Validate: each entry must have either debit OR credit, not both
    for (const entry of transaction.entries) {
      if (entry.debit > 0 && entry.credit > 0) {
        throw new BadRequestError(
          'Ledger entry cannot have both debit and credit amounts'
        );
      }

      if (entry.debit < 0 || entry.credit < 0) {
        throw new BadRequestError(
          'Ledger entry amounts must be non-negative'
        );
      }
    }

    // Validate: at least two entries (double-entry requirement)
    if (transaction.entries.length < 2) {
      throw new BadRequestError(
        'Double-entry transaction must have at least 2 entries'
      );
    }
  }

  /**
   * Create a purchase transaction (double-entry)
   * 
   * Example:
   * - Debit Buyer Wallet: 100 credits
   * - Credit Seller Wallet: 100 credits
   * Total: 100 = 100 ✓
   */
  static createPurchaseTransaction(
    buyerId: string,
    sellerId: string,
    amount: number,
    listingId?: string,
    description?: string
  ): DoubleEntryTransaction {
    const transactionId = uuidv4();

    const transaction: DoubleEntryTransaction = {
      id: transactionId,
      timestamp: new Date(),
      description: description || `Purchase transaction: ${amount} credits`,
      type: 'purchase',
      entries: [
        {
          accountId: buyerId,
          debit: amount,
          credit: 0,
          description: `Purchase debit: ${amount} credits`,
          transactionId,
          relatedListingId: listingId,
          counterpartyId: sellerId,
        },
        {
          accountId: sellerId,
          debit: 0,
          credit: amount,
          description: `Sale credit: ${amount} credits`,
          transactionId,
          relatedListingId: listingId,
          counterpartyId: buyerId,
        },
      ],
    };

    this.validateTransaction(transaction);
    return transaction;
  }

  /**
   * Create a transfer transaction (double-entry)
   * 
   * Example:
   * - Debit Sender Wallet: 50 credits
   * - Credit Receiver Wallet: 50 credits
   * Total: 50 = 50 ✓
   */
  static createTransferTransaction(
    fromUserId: string,
    toUserId: string,
    amount: number,
    description?: string
  ): DoubleEntryTransaction {
    const transactionId = uuidv4();

    const transaction: DoubleEntryTransaction = {
      id: transactionId,
      timestamp: new Date(),
      description: description || `Transfer: ${amount} credits`,
      type: 'transfer',
      entries: [
        {
          accountId: fromUserId,
          debit: amount,
          credit: 0,
          description: `Transfer out: ${amount} credits`,
          transactionId,
          counterpartyId: toUserId,
        },
        {
          accountId: toUserId,
          debit: 0,
          credit: amount,
          description: `Transfer in: ${amount} credits`,
          transactionId,
          counterpartyId: fromUserId,
        },
      ],
    };

    this.validateTransaction(transaction);
    return transaction;
  }

  /**
   * Create a grant transaction (double-entry)
   * 
   * Example:
   * - Debit System Account: 200 credits (source)
   * - Credit User Wallet: 200 credits
   * Total: 200 = 200 ✓
   */
  static createGrantTransaction(
    userId: string,
    amount: number,
    description?: string,
    sourceAccountId: string = 'system'
  ): DoubleEntryTransaction {
    const transactionId = uuidv4();

    const transaction: DoubleEntryTransaction = {
      id: transactionId,
      timestamp: new Date(),
      description: description || `Grant: ${amount} credits`,
      type: 'grant',
      entries: [
        {
          accountId: sourceAccountId,
          debit: amount,
          credit: 0,
          description: `Grant debit: ${amount} credits`,
          transactionId,
          counterpartyId: userId,
        },
        {
          accountId: userId,
          debit: 0,
          credit: amount,
          description: `Grant credit: ${amount} credits`,
          transactionId,
          counterpartyId: sourceAccountId,
        },
      ],
    };

    this.validateTransaction(transaction);
    return transaction;
  }

  /**
   * Create a refund transaction (double-entry)
   * 
   * Example:
   * - Debit Seller Wallet: 100 credits
   * - Credit Buyer Wallet: 100 credits
   * Total: 100 = 100 ✓
   */
  static createRefundTransaction(
    fromUserId: string,
    toUserId: string,
    amount: number,
    _originalTransactionId?: string,
    listingId?: string,
    description?: string
  ): DoubleEntryTransaction {
    const transactionId = uuidv4();

    const transaction: DoubleEntryTransaction = {
      id: transactionId,
      timestamp: new Date(),
      description: description || `Refund: ${amount} credits`,
      type: 'refund',
      entries: [
        {
          accountId: fromUserId,
          debit: amount,
          credit: 0,
          description: `Refund debit: ${amount} credits`,
          transactionId,
          relatedListingId: listingId,
          counterpartyId: toUserId,
        },
        {
          accountId: toUserId,
          debit: 0,
          credit: amount,
          description: `Refund credit: ${amount} credits`,
          transactionId,
          relatedListingId: listingId,
          counterpartyId: fromUserId,
        },
      ],
    };

    this.validateTransaction(transaction);
    return transaction;
  }

  /**
   * Calculate total debits for a transaction
   */
  static calculateTotalDebits(transaction: DoubleEntryTransaction): number {
    return transaction.entries.reduce((sum, entry) => sum + entry.debit, 0);
  }

  /**
   * Calculate total credits for a transaction
   */
  static calculateTotalCredits(transaction: DoubleEntryTransaction): number {
    return transaction.entries.reduce((sum, entry) => sum + entry.credit, 0);
  }

  /**
   * Verify transaction is balanced
   */
  static isBalanced(transaction: DoubleEntryTransaction): boolean {
    const totalDebits = this.calculateTotalDebits(transaction);
    const totalCredits = this.calculateTotalCredits(transaction);
    return totalDebits === totalCredits;
  }
}

