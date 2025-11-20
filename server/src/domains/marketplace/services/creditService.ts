import { PoolClient } from 'pg';
import { BadRequestError, InternalServerError } from '../../../shared/errors';
import { CreditWallet } from './walletService';
import { TransactionService } from './transactionService';

const DAILY_CLAIM_AMOUNT = 200;
const DAILY_CLAIM_COOLDOWN_HOURS = 24;
const WEEKLY_CLAIM_CAP = 1200;

/**
 * Atomic service for credit operations
 * Single Responsibility: Manage credit balances and claims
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
    if (!Number.isInteger(delta)) {
      throw new BadRequestError('Credit delta must be an integer');
    }

    if (delta === 0) {
      throw new BadRequestError('Amount must be non-zero');
    }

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
      throw new InternalServerError('Failed to update wallet');
    }

    if (wallet.balance < 0) {
      throw new BadRequestError('Insufficient credits for this operation');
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
      type: 'purchase_debit' | 'sale_credit' | 'credit_grant' | 'refund';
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
          AND type = 'credit_grant'
          AND description = 'daily_claim'
          AND created_at > (CURRENT_TIMESTAMP - INTERVAL '${DAILY_CLAIM_COOLDOWN_HOURS} HOURS')
      `,
      [userId]
    );

    if (parseInt(recentClaim.rows[0]?.count || '0', 10) > 0) {
      throw new BadRequestError('You can only claim free credits once every 24 hours');
    }

    // Check weekly cap
    const weeklyTotal = await client.query<{ total: string }>(
      `
        SELECT COALESCE(SUM(amount), 0) as total
        FROM credit_transactions
        WHERE user_id = $1
          AND type = 'credit_grant'
          AND description = 'daily_claim'
          AND created_at > (CURRENT_TIMESTAMP - INTERVAL '7 DAYS')
      `,
      [userId]
    );

    const claimedThisWeek = parseInt(weeklyTotal.rows[0]?.total || '0', 10);
    if (claimedThisWeek + DAILY_CLAIM_AMOUNT > WEEKLY_CLAIM_CAP) {
      throw new BadRequestError('Weekly free-credit cap reached. Try again next week.');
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
      DAILY_CLAIM_AMOUNT,
      {
        type: 'credit_grant',
        description: 'daily_claim',
      }
    );
  }
}

