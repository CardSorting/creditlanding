/**
 * Transaction Steps
 * 
 * Step-based transaction processing following Saga pattern.
 * Each step is atomic and can be rolled back independently.
 * 
 * This provides:
 * - Clear transaction flow
 * - Step-by-step execution
 * - Automatic rollback on failure
 * - Better error context
 */

import { PoolClient } from 'pg';
import { InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { PurchaseOperations } from '../../credits';
import { StockService } from './stockService';
import { DropOwnershipService } from '../../drops/services/dropOwnershipService';
import type { 
  MarketplaceListing, 
  MarketplacePurchase, 
  CreditWallet, 
  CreditTransaction 
} from '../types';

// ============================================
// Step Types
// ============================================

export interface TransactionStep<TInput, TOutput> {
  name: string;
  execute: (input: TInput, context: TransactionStepContext) => Promise<TOutput>;
  rollback?: (input: TInput, context: TransactionStepContext) => Promise<void>;
}

export interface TransactionStepContext {
  client: PoolClient;
  listing: MarketplaceListing;
  buyerId: string;
  sellerId: string;
  amount: number;
  idempotencyKey?: string;
}

export interface StepResult<T> {
  step: string;
  result: T;
  success: boolean;
  error?: Error;
}

// ============================================
// Purchase Transaction Steps
// ============================================

/**
 * Step 1: Process credit operations (debit buyer, credit seller)
 */
export const processCreditsStep: TransactionStep<
  TransactionStepContext,
  { buyerWallet: CreditWallet; sellerWallet: CreditWallet; buyerTransactionId: string; sellerTransactionId: string }
> = {
  name: 'processCredits',
  execute: async (context) => {
    const { client, listing, buyerId, sellerId, amount } = context;
    
    return PurchaseOperations.processPurchaseCredits(client, {
      buyerId,
      sellerId,
      amount,
      listingId: listing.id,
      listingTitle: listing.title,
      description: `Purchase: ${listing.title}`,
    });
  },
};

/**
 * Step 2: Record purchase record
 */
export const recordPurchaseStep: TransactionStep<
  TransactionStepContext & { processCredits: Awaited<ReturnType<typeof processCreditsStep.execute>> },
  MarketplacePurchase
> = {
  name: 'recordPurchase',
  execute: async (context) => {
    const { client, listing, buyerId, sellerId, amount, idempotencyKey } = context;
    
    const result = await client.query<MarketplacePurchase>(
      `
        INSERT INTO design_set_purchases (
          listing_id, design_set_id, buyer_id, seller_id, credits_spent, idempotency_key
        ) VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `,
      [
        listing.id,
        listing.design_set_id,
        buyerId,
        sellerId,
        amount,
        idempotencyKey || null,
      ]
    );

    const purchase = result.rows[0];
    if (!purchase) {
      throw new InternalServerError('Failed to create purchase record');
    }

    return purchase;
  },
};

/**
 * Step 3: Update stock
 */
export const updateStockStep: TransactionStep<
  TransactionStepContext & { purchase: MarketplacePurchase },
  void
> = {
  name: 'updateStock',
  execute: async (context) => {
    const { client, listing } = context;
    
    await StockService.decrementStock(
      client,
      listing.id,
      listing.stock_available
    );
  },
};

/**
 * Step 4: Create ownership token (for drops only)
 */
export const createOwnershipTokenStep: TransactionStep<
  TransactionStepContext & { purchase: MarketplacePurchase },
  void
> = {
  name: 'createOwnershipToken',
  execute: async (context) => {
    const { client, listing, purchase, buyerId, amount } = context;
    
    // Only for drops
    if (!listing.is_drop) {
      return;
    }

    try {
      await DropOwnershipService.createOwnershipToken(
        client,
        purchase.id,
        listing.id,
        listing.design_set_id,
        buyerId,
        amount
      );
    } catch (error: any) {
      logger.error('Failed to create ownership token for drop purchase', {
        error: error?.message,
        purchaseId: purchase.id,
        listingId: listing.id,
        buyerId,
      });
      // Don't fail the purchase if ownership token creation fails
      // The purchase is still valid, ownership token is just metadata
    }
  },
};

// ============================================
// Step Executor
// ============================================

/**
 * Execute transaction steps sequentially
 * Provides automatic rollback on failure
 */
export async function executeTransactionSteps<TContext extends TransactionStepContext>(
  steps: TransactionStep<any, any>[],
  initialContext: TContext
): Promise<{ context: any; results: StepResult<any>[] }> {
  const results: StepResult<any>[] = [];
  const executedSteps: Array<{ step: TransactionStep<any, any>; context: any }> = [];
  let currentContext: any = initialContext;

  try {
    for (const step of steps) {
      const stepResult = await step.execute(currentContext, initialContext);
      
      results.push({
        step: step.name,
        result: stepResult,
        success: true,
      });

      // Update context with step result
      currentContext = {
        ...currentContext,
        [step.name]: stepResult,
      };

      executedSteps.push({ step, context: currentContext });
    }

    return { context: currentContext, results };
  } catch (error: any) {
    // Rollback executed steps in reverse order
    for (let i = executedSteps.length - 1; i >= 0; i--) {
      const { step, context } = executedSteps[i];
      if (step.rollback) {
        try {
          await step.rollback(context, initialContext);
        } catch (rollbackError: any) {
          logger.error(`Failed to rollback step ${step.name}`, {
            error: rollbackError?.message,
            originalError: error?.message,
          });
        }
      }
    }

    results.push({
      step: executedSteps[executedSteps.length - 1]?.step.name || 'unknown',
      result: null,
      success: false,
      error: error,
    });

    throw error;
  }
}

