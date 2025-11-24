/**
 * Credit Service
 * 
 * Responsibilities:
 * - Adjust credit balances (atomic operations)
 * - Daily credit claims
 * - Credit claim validation (cooldown, weekly cap)
 * 
 * Enhanced with world-class patterns:
 * - Aggregate Root (DDD)
 * - Domain Events
 * - Circuit Breaker (resilience)
 * - Retry Policy (transient failures)
 * - Audit Logging (compliance)
 * - Distributed Tracing (observability)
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

// Import world-class patterns
import { CreditWalletAggregate } from '../aggregates/creditWalletAggregate';
import { CreditEventPublisher } from '../events/eventPublisher';
import { BalanceAdjustedEvent, DailyClaimProcessedEvent, InsufficientCreditsErrorEvent, WeeklyCapReachedEvent } from '../events/domainEvents';
import { circuitBreakerManager } from '../resilience/circuitBreaker';
import { RetryPolicies } from '../resilience/retryPolicy';
import { AuditLogger } from '../audit/auditLogger';
import { TracingService } from '../observability/tracing';

export class CreditService {
  /**
   * Adjust credit balance (atomic operation) - Enhanced with World-Class Patterns
   * This is the ONLY way to modify credit balances
   * 
   * Uses:
   * - Aggregate Root pattern (DDD) for invariant enforcement
   * - Domain Events for event sourcing
   * - Circuit Breaker for resilience
   * - Retry Policy for transient failures
   * - Audit Logging for compliance
   * - Distributed Tracing for observability
   */
  static async adjustBalance(
    client: PoolClient,
    userId: string,
    delta: number,
    operationType: string = 'adjustment',
    metadata?: {
      transactionId?: string;
      traceId?: string;
      spanId?: string;
      ipAddress?: string;
      userAgent?: string;
    }
  ): Promise<CreditWallet> {
    return TracingService.trace(
      'credit.adjustBalance',
      async (span) => {
        span.setAttribute('user.id', userId);
        span.setAttribute('credit.delta', delta);
        span.setAttribute('operation.type', operationType);

        validateUserId(userId);
        validateCreditAmount(delta);

        // Get circuit breaker for database operations
        const dbBreaker = circuitBreakerManager.getBreaker('database-operations', {
          failureThreshold: 5,
          timeout: 60000,
        });

        // Ensure wallet exists with retry and circuit breaker
        await dbBreaker.execute(
          () => RetryPolicies.database.execute(
            () => WalletService.ensureWallet(userId, client),
            'ensureWallet'
          ),
          'ensureWallet'
        );

        // Load wallet and create aggregate
        const walletResult = await client.query<CreditWallet>(
          `SELECT * FROM credit_wallets WHERE user_id = $1 FOR UPDATE`,
          [userId]
        );

        let wallet: CreditWallet;
        let aggregate: CreditWalletAggregate;

        if (walletResult.rows.length === 0) {
          // Create new wallet aggregate
          aggregate = CreditWalletAggregate.create(userId, CREDIT_CLAIM.DEFAULT_STARTING_BALANCE, {
            userId,
            traceId: metadata?.traceId,
            spanId: metadata?.spanId,
          });

          // Publish wallet created event
          const events = aggregate.getUncommittedEvents();
          for (const event of events) {
            await CreditEventPublisher.publish(event as any, client);
          }
          aggregate.markEventsAsCommitted();

          wallet = aggregate.getWallet();

          // Insert wallet into database
          await client.query(
            `INSERT INTO credit_wallets (user_id, balance, created_at, updated_at)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (user_id) DO NOTHING`,
            [wallet.user_id, wallet.balance, wallet.created_at, wallet.updated_at]
          );
        } else {
          wallet = walletResult.rows[0];
          aggregate = new CreditWalletAggregate(wallet, 0);
        }

        const previousBalance = aggregate.getBalance();

        // Check if sufficient credits (for debits) - aggregate enforces invariant
        if (delta < 0 && !aggregate.hasSufficientCredits(Math.abs(delta))) {
          const shortfall = aggregate.getCreditShortfall(Math.abs(delta));
          
          // Publish insufficient credits event
          const errorEvent = new InsufficientCreditsErrorEvent(
            userId,
            userId,
            previousBalance,
            Math.abs(delta),
            operationType,
            {
              userId,
              traceId: metadata?.traceId,
              spanId: metadata?.spanId,
            }
          );
          await CreditEventPublisher.publish(errorEvent, client);

          // Audit log failure
          await AuditLogger.logFailure(
            userId,
            'balance_adjustment',
            'credit_wallet',
            userId,
            `Insufficient credits. Balance: ${previousBalance}, Required: ${Math.abs(delta)}`,
            {
              ipAddress: metadata?.ipAddress,
              userAgent: metadata?.userAgent,
              client,
            }
          );

          throw new BadRequestError(
            `${ERROR_MESSAGES.INSUFFICIENT_CREDITS_FOR_OPERATION}. Current balance: ${previousBalance}, Required: ${Math.abs(delta)}`
          );
        }

        // Adjust balance using aggregate (enforces invariants and generates events)
        aggregate.adjustBalance(delta, operationType, metadata?.transactionId, {
          userId,
          traceId: metadata?.traceId,
          spanId: metadata?.spanId,
        });

        // Get uncommitted events
        const events = aggregate.getUncommittedEvents();

        // Update database with retry and circuit breaker
        const updated = await dbBreaker.execute(
          () => RetryPolicies.database.execute(
            async () => {
              const result = await client.query<CreditWallet>(
                `
                  UPDATE credit_wallets
                  SET balance = $1, updated_at = CURRENT_TIMESTAMP
                  WHERE user_id = $2
                    AND (balance + $3) >= 0
                  RETURNING *
                `,
                [aggregate.getBalance(), userId, delta]
              );

              if (!result.rows[0]) {
                throw new BadRequestError(
                  `Insufficient credits. Current balance: ${previousBalance}, Required: ${Math.abs(delta)}`
                );
              }

              return result.rows[0];
            },
            'updateBalance'
          ),
          'updateBalance'
        );

        // Publish domain events
        for (const event of events) {
          await CreditEventPublisher.publish(event as any, client);
        }
        aggregate.markEventsAsCommitted();

        // Audit log success
        await AuditLogger.logBalanceAdjustment(
          userId,
          delta,
          previousBalance,
          updated.balance,
          operationType,
          metadata?.transactionId,
          {
            ipAddress: metadata?.ipAddress,
            userAgent: metadata?.userAgent,
            client,
          }
        );

        span.setAttribute('wallet.balance', updated.balance);
        span.setAttribute('wallet.user_id', updated.user_id);

        creditLogger.balanceAdjustment(userId, delta, updated.balance, {
          transactionId: metadata?.transactionId,
        });

        return updated;
      },
      {
        'user.id': userId,
        'operation.type': operationType,
      }
    );
  }

  /**
   * Adjust balance and record transaction atomically - Enhanced Version
   * This is the preferred method for all credit operations
   * Returns wallet and transaction ID
   * 
   * Uses all world-class patterns: Aggregate, Events, Circuit Breaker, Retry, Audit, Tracing
   */
  static async adjustBalanceWithTransaction(
    client: PoolClient,
    userId: string,
    delta: number,
    options: AdjustBalanceOptions & {
      operationType?: string;
      metadata?: {
        traceId?: string;
        spanId?: string;
        ipAddress?: string;
        userAgent?: string;
      };
    }
  ): Promise<{ wallet: CreditWallet; transactionId: string }> {
    return TracingService.trace(
      'credit.adjustBalanceWithTransaction',
      async (span) => {
        span.setAttribute('user.id', userId);
        span.setAttribute('credit.delta', delta);
        span.setAttribute('transaction.type', options.type);

        // Adjust balance using enhanced method
        const wallet = await this.adjustBalance(
          client,
          userId,
          delta,
          options.operationType || options.type,
          {
            traceId: options.metadata?.traceId,
            spanId: options.metadata?.spanId,
            ipAddress: options.metadata?.ipAddress,
            userAgent: options.metadata?.userAgent,
          }
        );

        // Record transaction with retry and circuit breaker
        const dbBreaker = circuitBreakerManager.getBreaker('database-operations');
        const transactionId = await dbBreaker.execute(
          () => RetryPolicies.database.execute(
            () => TransactionService.recordTransaction(
              client,
              userId,
              delta,
              options.type,
              {
                description: options.description,
                relatedListingId: options.relatedListingId,
                counterpartyId: options.counterpartyId,
              }
            ),
            'recordTransaction'
          ),
          'recordTransaction'
        );

        span.setAttribute('transaction.id', transactionId);

        return { wallet, transactionId };
      },
      {
        'user.id': userId,
        'transaction.type': options.type,
      }
    );
  }

  /**
   * Validate daily credit claim eligibility - Enhanced Version
   * 
   * Uses Circuit Breaker, Retry Policy, and Distributed Tracing
   */
  static async validateDailyClaimEligibility(
    client: PoolClient,
    userId: string,
    metadata?: {
      traceId?: string;
      spanId?: string;
    }
  ): Promise<void> {
    return TracingService.trace(
      'credit.validateDailyClaimEligibility',
      async (span) => {
        span.setAttribute('user.id', userId);

        validateUserId(userId);

        const dbBreaker = circuitBreakerManager.getBreaker('database-operations');

        // Lock wallet row with retry and circuit breaker
        await dbBreaker.execute(
          () => RetryPolicies.database.execute(
            () => WalletService.ensureWallet(userId, client),
            'ensureWallet'
          ),
          'ensureWallet'
        );

        // Check cooldown with retry
        const recentClaim = await dbBreaker.execute(
          () => RetryPolicies.database.execute(
            async () => {
              return await client.query<{ count: string }>(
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
            },
            'checkCooldown'
          ),
          'checkCooldown'
        );

        if (parseCount(recentClaim.rows) > 0) {
          throw new BadRequestError(ERROR_MESSAGES.DAILY_CLAIM_COOLDOWN);
        }

        // Check weekly cap with retry
        const weeklyTotal = await dbBreaker.execute(
          () => RetryPolicies.database.execute(
            async () => {
              return await client.query<{ total: string }>(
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
            },
            'checkWeeklyCap'
          ),
          'checkWeeklyCap'
        );

        const claimedThisWeek = safeParseInt(weeklyTotal.rows[0]?.total);
        if (claimedThisWeek + CREDIT_CLAIM.DAILY_CLAIM_AMOUNT > CREDIT_CLAIM.WEEKLY_CLAIM_CAP) {
          // Publish weekly cap reached event
          const capEvent = new WeeklyCapReachedEvent(
            userId,
            userId,
            claimedThisWeek,
            CREDIT_CLAIM.WEEKLY_CLAIM_CAP,
            {
              userId,
              traceId: metadata?.traceId,
              spanId: metadata?.spanId,
            }
          );
          await CreditEventPublisher.publish(capEvent, client);

          throw new BadRequestError(
            `${ERROR_MESSAGES.WEEKLY_CLAIM_CAP_REACHED}. Claimed this week: ${claimedThisWeek}, Cap: ${CREDIT_CLAIM.WEEKLY_CLAIM_CAP}`
          );
        }
      },
      {
        'user.id': userId,
      }
    );
  }

  /**
   * Process daily credit claim - Enhanced Version
   * This is the ONLY way to claim daily credits
   * 
   * Uses all world-class patterns: Aggregate, Events, Circuit Breaker, Retry, Audit, Tracing
   */
  static async claimDailyCredits(
    client: PoolClient,
    userId: string,
    metadata?: {
      traceId?: string;
      spanId?: string;
      ipAddress?: string;
      userAgent?: string;
    }
  ): Promise<CreditWallet> {
    return TracingService.trace(
      'credit.claimDailyCredits',
      async (span) => {
        span.setAttribute('user.id', userId);

        // Lock wallet row first
        const dbBreaker = circuitBreakerManager.getBreaker('database-operations');
        await dbBreaker.execute(
          () => RetryPolicies.database.execute(
            () => WalletService.ensureWallet(userId, client),
            'ensureWallet'
          ),
          'ensureWallet'
        );

        // Validate eligibility
        await this.validateDailyClaimEligibility(client, userId, metadata);

        // Process claim
        const { wallet, transactionId } = await this.adjustBalanceWithTransaction(
          client,
          userId,
          CREDIT_CLAIM.DAILY_CLAIM_AMOUNT,
          {
            type: TRANSACTION_TYPE.CREDIT_GRANT,
            description: 'daily_claim',
            operationType: 'daily_claim',
            metadata,
          }
        );

        // Calculate weekly total for event
        const weeklyTotalResult = await client.query<{ total: string }>(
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
        const weeklyTotal = safeParseInt(weeklyTotalResult.rows[0]?.total);

        // Publish daily claim processed event
        const claimEvent = new DailyClaimProcessedEvent(
          userId,
          userId,
          CREDIT_CLAIM.DAILY_CLAIM_AMOUNT,
          wallet.balance,
          weeklyTotal,
          transactionId,
          {
            userId,
            transactionId,
            traceId: metadata?.traceId,
            spanId: metadata?.spanId,
          }
        );
        await CreditEventPublisher.publish(claimEvent, client);

        // Audit log daily claim
        await AuditLogger.logDailyClaim(
          userId,
          CREDIT_CLAIM.DAILY_CLAIM_AMOUNT,
          wallet.balance,
          weeklyTotal,
          transactionId,
          {
            ipAddress: metadata?.ipAddress,
            userAgent: metadata?.userAgent,
            client,
          }
        );

        span.setAttribute('wallet.balance', wallet.balance);
        span.setAttribute('weekly.total', weeklyTotal);

        return wallet;
      },
      {
        'user.id': userId,
      }
    );
  }

  /**
   * Get current wallet balance - Enhanced Version
   * 
   * Uses Circuit Breaker, Retry Policy, and Distributed Tracing
   */
  static async getBalance(
    userId: string,
    clientOrPool?: PoolClient,
    metadata?: {
      traceId?: string;
      spanId?: string;
    }
  ): Promise<number> {
    return TracingService.trace(
      'credit.getBalance',
      async (span) => {
        span.setAttribute('user.id', userId);

        const dbBreaker = circuitBreakerManager.getBreaker('database-operations');
        const wallet = await dbBreaker.execute(
          () => RetryPolicies.database.execute(
            () => WalletService.getWallet(userId, clientOrPool),
            'getWallet'
          ),
          'getWallet'
        );

        if (!wallet) {
          span.setAttribute('balance', 0);
          return 0;
        }

        // Validate balance is a valid number
        const balance = wallet.balance;
        if (typeof balance !== 'number' || isNaN(balance) || !isFinite(balance)) {
          throw new InternalServerError(`Invalid wallet balance for user ${userId}: ${balance}`);
        }

        span.setAttribute('balance', balance);
        return balance;
      },
      {
        'user.id': userId,
      }
    );
  }
}

