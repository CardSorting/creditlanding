import { PoolClient } from 'pg';
import { BadRequestError, InternalServerError } from '../../../shared/errors';
import { TransactionService } from './transactionService';
import {
  CREDIT_CLAIM,
  ERROR_MESSAGES,
  TRANSACTION_TYPE,
} from '../constants';
import type { CreditWallet, TransactionType } from '../types';
import { validateCreditAmount } from '../utils/validators';
import { parseCount, safeParseInt } from '../utils/serviceHelpers';

/**
 * Credit Service
 * 
 * Responsibilities:
 * - Adjust credit balances (atomic operations)
 * - Daily credit claims
 * - Credit claim validation (cooldown, weekly cap)
 * 
 * Does NOT:
 * - Record transactions (delegates to TransactionService)
 * - Handle wallet summaries (delegates to WalletService)
 */
export class CreditService {
  /**
   * Adjust credit balance (atomic operation)
   */
  static async adjustBalance(
    client: PoolClient,
    userId: string,
    delta: number
  ): Promise<CreditWallet> {
    validateCreditAmount(delta);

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
   */
  static async adjustBalanceWithTransaction(
    client: PoolClient,
    userId: string,
    delta: number,
    tx: {
      type: TransactionType;
      description: string;
      relatedListingId?: string | null;
      counterpartyId?: string | null;
    }
  ): Promise<CreditWallet> {
    const wallet = await this.adjustBalance(client, userId, delta);
    
    await TransactionService.recordTransaction(
      client,
      userId,
      delta,
      tx.type,
      {
        description: tx.description,
        relatedListingId: tx.relatedListingId,
        counterpartyId: tx.counterpartyId,
      }
    );

    return wallet;
  }

  /**
   * Validate daily credit claim eligibility
   */
  static async validateDailyClaimEligibility(
    client: PoolClient,
    userId: string
  ): Promise<void> {
    // Check cooldown: 1 claim per 24h
    const recentClaim = await client.query<{ count: string }>(
      `
        SELECT COUNT(*) as count
        FROM credit_transactions
        WHERE user_id = $1
          AND type = '${TRANSACTION_TYPE.CREDIT_GRANT}'
          AND description = 'daily_claim'
          AND created_at > (CURRENT_TIMESTAMP - INTERVAL '${CREDIT_CLAIM.DAILY_CLAIM_COOLDOWN_HOURS} HOURS')
      `,
      [userId]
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
          AND type = '${TRANSACTION_TYPE.CREDIT_GRANT}'
          AND description = 'daily_claim'
          AND created_at > (CURRENT_TIMESTAMP - INTERVAL '7 DAYS')
      `,
      [userId]
    );

    const claimedThisWeek = safeParseInt(weeklyTotal.rows[0]?.total);
    if (claimedThisWeek + CREDIT_CLAIM.DAILY_CLAIM_AMOUNT > CREDIT_CLAIM.WEEKLY_CLAIM_CAP) {
      throw new BadRequestError(ERROR_MESSAGES.WEEKLY_CLAIM_CAP_REACHED);
    }
  }

  /**
   * Process daily credit claim
   */
  static async claimDailyCredits(
    client: PoolClient,
    userId: string
  ): Promise<CreditWallet> {
    await this.validateDailyClaimEligibility(client, userId);

    return await this.adjustBalanceWithTransaction(
      client,
      userId,
      CREDIT_CLAIM.DAILY_CLAIM_AMOUNT,
      {
        type: TRANSACTION_TYPE.CREDIT_GRANT,
        description: 'daily_claim',
      }
    );
  }
}

