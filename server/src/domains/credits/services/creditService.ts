/**
 * Credit Service
 * 
 * Responsibilities:
 * - Adjust credit balances (atomic operations)
 * - Daily credit claims
 * - Credit claim validation (cooldown, weekly cap)
 * 
 * Single Source of Truth for all credit balance operations
 */

import { PoolClient } from 'pg';
import { BadRequestError, InternalServerError } from '../../../shared/errors';
import {
  CREDIT_CLAIM,
  ERROR_MESSAGES,
  TRANSACTION_TYPE,
} from '../constants';
import type { CreditWallet, AdjustBalanceOptions } from '../types';
import { validateCreditAmount, validateUserId } from '../validators';
import { parseCount, safeParseInt } from '../utils/serviceHelpers';
import { TransactionService } from './transactionService';
import { WalletService } from './walletService';
import { creditLogger } from '../utils/logger';

export class CreditService {
  /**
   * Adjust credit balance (atomic operation)
   * This is the ONLY way to modify credit balances
   * 
   * FIXED: Added balance constraint in WHERE clause to prevent negative balances
   * FIXED: Added row locking to prevent race conditions
   */
  static async adjustBalance(
    client: PoolClient,
    userId: string,
    delta: number
  ): Promise<CreditWallet> {
    validateUserId(userId);
    validateCreditAmount(delta);

    // Ensure wallet exists (this locks the row)
    await WalletService.ensureWallet(userId, client);

    // Update balance with constraint: prevent negative balance in WHERE clause
    // This ensures atomicity - balance cannot go negative
    const updated = await client.query<CreditWallet>(
      `
        UPDATE credit_wallets
        SET balance = balance + $1, updated_at = CURRENT_TIMESTAMP
        WHERE user_id = $2
          AND (balance + $1) >= 0
        RETURNING *
      `,
      [delta, userId]
    );

    const wallet = updated.rows[0];
    if (!wallet) {
      // Check if wallet exists (might be deleted) or if constraint prevented update
      const checkWallet = await client.query<CreditWallet>(
        `SELECT * FROM credit_wallets WHERE user_id = $1`,
        [userId]
      );
      
      if (!checkWallet.rows[0]) {
        throw new InternalServerError(ERROR_MESSAGES.FAILED_WALLET_UPDATE);
      }
      
      // Wallet exists but constraint prevented update (insufficient balance)
      const currentBalance = checkWallet.rows[0].balance;
      throw new BadRequestError(
        `${ERROR_MESSAGES.INSUFFICIENT_CREDITS_FOR_OPERATION}. Current balance: ${currentBalance}, Required: ${Math.abs(delta)}`
      );
    }

    // Double-check balance is valid (should never be negative due to WHERE clause)
    if (wallet.balance < 0) {
      creditLogger.error('Balance constraint violation detected', undefined, {
        userId,
        delta,
        balance: wallet.balance,
      });
      throw new InternalServerError('Balance constraint violation detected');
    }

    creditLogger.balanceAdjustment(userId, delta, wallet.balance, {
      transactionId: undefined, // Will be set after transaction recording
    });

    return wallet;
  }

  /**
   * Adjust balance and record transaction atomically
   * This is the preferred method for all credit operations
   * Returns wallet and transaction ID
   * 
   * NOTE: Transaction is recorded after balance adjustment.
   * This is acceptable because:
   * 1. Both operations are within the same database transaction
   * 2. If transaction recording fails, the entire transaction rolls back
   * 3. Balance adjustment and transaction recording are atomic together
   * 
   * Alternative: Use database trigger to auto-record transactions,
   * but current approach provides more control and explicit transaction IDs.
   */
  static async adjustBalanceWithTransaction(
    client: PoolClient,
    userId: string,
    delta: number,
    options: AdjustBalanceOptions
  ): Promise<{ wallet: CreditWallet; transactionId: string }> {
    // Adjust balance first (this is the critical operation)
    const wallet = await this.adjustBalance(client, userId, delta);
    
    // Record transaction (if this fails, entire transaction rolls back)
    // Both operations are atomic within the database transaction
    const transactionId = await TransactionService.recordTransaction(
      client,
      userId,
      delta,
      options.type,
      {
        description: options.description,
        relatedListingId: options.relatedListingId,
        counterpartyId: options.counterpartyId,
      }
    );

    return { wallet, transactionId };
  }

  /**
   * Validate daily credit claim eligibility
   * 
   * FIXED: Uses parameterized query to prevent SQL injection
   * FIXED: Locks wallet row to prevent concurrent claims
   * FIXED: Validates cooldown and weekly cap atomically
   */
  static async validateDailyClaimEligibility(
    client: PoolClient,
    userId: string
  ): Promise<void> {
    validateUserId(userId);

    // Lock wallet row to prevent concurrent claims
    // This ensures only one claim can be validated at a time
    await WalletService.ensureWallet(userId, client); // This locks the row with FOR UPDATE

    // Check cooldown: 1 claim per 24h
    // Use parameterized query to prevent SQL injection
    const recentClaim = await client.query<{ count: string }>(
      `
        SELECT COUNT(*) as count
        FROM credit_transactions
        WHERE user_id = $1
          AND type = $2
          AND description = 'daily_claim'
          AND created_at > (CURRENT_TIMESTAMP - INTERVAL '1 HOUR' * $3)
      `,
      [userId, TRANSACTION_TYPE.CREDIT_GRANT, CREDIT_CLAIM.DAILY_CLAIM_COOLDOWN_HOURS]
    );

    if (parseCount(recentClaim.rows) > 0) {
      throw new BadRequestError(ERROR_MESSAGES.DAILY_CLAIM_COOLDOWN);
    }

    // Check weekly cap
    // Use parameterized query for days interval
    const weeklyTotal = await client.query<{ total: string }>(
      `
        SELECT COALESCE(SUM(amount), 0) as total
        FROM credit_transactions
        WHERE user_id = $1
          AND type = $2
          AND description = 'daily_claim'
          AND created_at > (CURRENT_TIMESTAMP - INTERVAL '1 DAY' * $3)
      `,
      [userId, TRANSACTION_TYPE.CREDIT_GRANT, 7]
    );

    const claimedThisWeek = safeParseInt(weeklyTotal.rows[0]?.total);
    if (claimedThisWeek + CREDIT_CLAIM.DAILY_CLAIM_AMOUNT > CREDIT_CLAIM.WEEKLY_CLAIM_CAP) {
      throw new BadRequestError(
        `${ERROR_MESSAGES.WEEKLY_CLAIM_CAP_REACHED}. Claimed this week: ${claimedThisWeek}, Cap: ${CREDIT_CLAIM.WEEKLY_CLAIM_CAP}`
      );
    }
  }

  /**
   * Process daily credit claim
   * This is the ONLY way to claim daily credits
   * 
   * IMPROVED: Validation happens after wallet lock is acquired,
   * preventing race conditions where multiple claims pass validation
   */
  static async claimDailyCredits(
    client: PoolClient,
    userId: string
  ): Promise<CreditWallet> {
    // Lock wallet row first (via ensureWallet) to prevent concurrent claims
    // This ensures only one claim can be validated and processed at a time
    await WalletService.ensureWallet(userId, client);
    
    // Validate eligibility (wallet row is locked, preventing race conditions)
    await this.validateDailyClaimEligibility(client, userId);

    // Process claim (validation already checked, but double-check in adjustBalance)
    const { wallet } = await this.adjustBalanceWithTransaction(
      client,
      userId,
      CREDIT_CLAIM.DAILY_CLAIM_AMOUNT,
      {
        type: TRANSACTION_TYPE.CREDIT_GRANT,
        description: 'daily_claim',
      }
    );
    return wallet;
  }

  /**
   * Get current wallet balance
   * 
   * FIXED: Added validation to ensure balance is a valid number
   */
  static async getBalance(
    userId: string,
    clientOrPool?: PoolClient
  ): Promise<number> {
    const wallet = await WalletService.getWallet(userId, clientOrPool);
    
    if (!wallet) {
      return 0;
    }
    
    // Validate balance is a valid number
    const balance = wallet.balance;
    if (typeof balance !== 'number' || isNaN(balance) || !isFinite(balance)) {
      throw new InternalServerError(`Invalid wallet balance for user ${userId}: ${balance}`);
    }
    
    return balance;
  }
}

