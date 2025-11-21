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

export class CreditService {
  /**
   * Adjust credit balance (atomic operation)
   * This is the ONLY way to modify credit balances
   */
  static async adjustBalance(
    client: PoolClient,
    userId: string,
    delta: number
  ): Promise<CreditWallet> {
    validateUserId(userId);
    validateCreditAmount(delta);

    // Ensure wallet exists
    await WalletService.ensureWallet(userId, client);

    const updated = await client.query<CreditWallet>(
      `
        UPDATE credit_wallets
        SET balance = balance + $1, updated_at = CURRENT_TIMESTAMP
        WHERE user_id = $2
        RETURNING *
      `,
      [delta, userId]
    );

    const wallet = updated.rows[0];
    if (!wallet) {
      throw new InternalServerError(ERROR_MESSAGES.FAILED_WALLET_UPDATE);
    }

    if (wallet.balance < 0) {
      throw new BadRequestError(ERROR_MESSAGES.INSUFFICIENT_CREDITS_FOR_OPERATION);
    }

    return wallet;
  }

  /**
   * Adjust balance and record transaction atomically
   * This is the preferred method for all credit operations
   * Returns wallet and transaction ID
   */
  static async adjustBalanceWithTransaction(
    client: PoolClient,
    userId: string,
    delta: number,
    options: AdjustBalanceOptions
  ): Promise<{ wallet: CreditWallet; transactionId: string }> {
    const wallet = await this.adjustBalance(client, userId, delta);
    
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
   */
  static async validateDailyClaimEligibility(
    client: PoolClient,
    userId: string
  ): Promise<void> {
    validateUserId(userId);

    // Check cooldown: 1 claim per 24h
    const recentClaim = await client.query<{ count: string }>(
      `
        SELECT COUNT(*) as count
        FROM credit_transactions
        WHERE user_id = $1
          AND type = $2
          AND description = 'daily_claim'
          AND created_at > (CURRENT_TIMESTAMP - INTERVAL '${CREDIT_CLAIM.DAILY_CLAIM_COOLDOWN_HOURS} HOURS')
      `,
      [userId, TRANSACTION_TYPE.CREDIT_GRANT]
    );

    if (parseCount(recentClaim.rows) > 0) {
      throw new BadRequestError(ERROR_MESSAGES.DAILY_CLAIM_COOLDOWN);
    }

    // Check weekly cap
    const weeklyTotal = await client.query<{ total: string }>(
      `
        SELECT COALESCE(SUM(amount), 0) as total
        FROM credit_transactions
        WHERE user_id = $1
          AND type = $2
          AND description = 'daily_claim'
          AND created_at > (CURRENT_TIMESTAMP - INTERVAL '7 DAYS')
      `,
      [userId, TRANSACTION_TYPE.CREDIT_GRANT]
    );

    const claimedThisWeek = safeParseInt(weeklyTotal.rows[0]?.total);
    if (claimedThisWeek + CREDIT_CLAIM.DAILY_CLAIM_AMOUNT > CREDIT_CLAIM.WEEKLY_CLAIM_CAP) {
      throw new BadRequestError(ERROR_MESSAGES.WEEKLY_CLAIM_CAP_REACHED);
    }
  }

  /**
   * Process daily credit claim
   * This is the ONLY way to claim daily credits
   */
  static async claimDailyCredits(
    client: PoolClient,
    userId: string
  ): Promise<CreditWallet> {
    await this.validateDailyClaimEligibility(client, userId);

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
   */
  static async getBalance(
    userId: string,
    clientOrPool?: PoolClient
  ): Promise<number> {
    const wallet = await WalletService.getWallet(userId, clientOrPool);
    return wallet?.balance || 0;
  }
}

