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
 * - Type-safe step execution
 * - Centralized error handling
 * - Compensating transactions
 * 
 * Industry Best Practices:
 * - Saga pattern for distributed transactions
 * - Atomic step execution
 * - Compensating transactions for rollback
 * - Clear step boundaries
 * - Idempotent operations
 */

import { PoolClient } from 'pg';
import logger from '../../../shared/utils/logger';
import { PurchaseOperations } from '../../credits';
import { StockService } from './stockService';
import { DropOwnershipService } from '../../drops/services/dropOwnershipService';
import { TransactionErrorFactory } from './transactionErrors';
import { TransactionStepBuilder } from './transactionStepBuilder';
import type { TransactionState } from './transactionState';
import type { SagaStep } from './sagaOrchestrator';
import type { 
  MarketplaceListing, 
  MarketplacePurchase, 
  CreditWallet, 
  CreditTransaction 
} from '../types';

// ============================================
// Step Input Types
// ============================================

export interface ProcessCreditsStepInput extends TransactionState {
  // Input is the transaction state
}

export interface ProcessCreditsStepOutput {
  buyerWallet: CreditWallet;
  sellerWallet: CreditWallet;
  buyerTransactionId: string;
  sellerTransactionId: string;
}

export interface RecordPurchaseStepInput extends TransactionState {
  processCredits: ProcessCreditsStepOutput;
}

export interface UpdateStockStepInput extends TransactionState {
  purchase: MarketplacePurchase;
}

export interface CreateOwnershipTokenStepInput extends TransactionState {
  purchase: MarketplacePurchase;
}

// ============================================
// Purchase Transaction Steps
// ============================================

/**
 * Step 1: Process credit operations (debit buyer, credit seller)
 * Compensates by reversing the credit operations
 */
export const processCreditsStep: SagaStep<ProcessCreditsStepInput, ProcessCreditsStepOutput> =
  TransactionStepBuilder.create<ProcessCreditsStepInput, ProcessCreditsStepOutput>({
    name: 'processCredits',
    execute: async (input, state) => {
      const { client, listing, buyerId, sellerId, amount } = state;
      
      return PurchaseOperations.processPurchaseCredits(client, {
        buyerId,
        sellerId,
        amount,
        listingId: listing.id,
        listingTitle: listing.title,
        description: `Purchase: ${listing.title}`,
      });
    },
    compensate: async (input, output, state) => {
      // Compensate by reversing the credit operations
      // Note: This would require a refund operation in the credits domain
      // For now, we rely on database transaction rollback
      logger.warn('Compensating processCredits step - relying on transaction rollback', {
        buyerTransactionId: output.buyerTransactionId,
        sellerTransactionId: output.sellerTransactionId,
      });
    },
    retry: {
      maxAttempts: 3,
      backoffMs: 100,
    },
  });

/**
 * Step 2: Record purchase record
 * Compensates by deleting the purchase record
 */
export const recordPurchaseStep: SagaStep<RecordPurchaseStepInput, MarketplacePurchase> =
  TransactionStepBuilder.create<RecordPurchaseStepInput, MarketplacePurchase>({
    name: 'recordPurchase',
    execute: async (input, state) => {
      const { client, listing, buyerId, sellerId, amount, idempotencyKey } = state;
      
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
        throw TransactionErrorFactory.createPurchaseCreationError();
      }

      return purchase;
    },
    compensate: async (input, output, state) => {
      // Compensate by deleting the purchase record
      await state.client.query(
        'DELETE FROM design_set_purchases WHERE id = $1',
        [output.id]
      );
    },
  });

/**
 * Step 3: Update stock
 * Compensates by incrementing stock back
 */
export const updateStockStep: SagaStep<UpdateStockStepInput, void> =
  TransactionStepBuilder.create<UpdateStockStepInput, void>({
    name: 'updateStock',
    execute: async (input, state) => {
      const { client, listing } = state;
      
      await StockService.decrementStock(
        client,
        listing.id,
        listing.stock_available
      );
    },
    compensate: async (input, output, state) => {
      // Compensate by incrementing stock back
      // Increment by 1 (assuming single purchase per transaction)
      await state.client.query(
        `
          UPDATE marketplace_listings 
          SET stock_available = COALESCE(stock_available, 0) + 1,
              updated_at = NOW()
          WHERE id = $1
        `,
        [state.listing.id]
      );
    },
  });

/**
 * Step 4: Create ownership token (for drops only)
 * Compensates by deleting the ownership token
 */
export const createOwnershipTokenStep: SagaStep<CreateOwnershipTokenStepInput, void> =
  TransactionStepBuilder.create<CreateOwnershipTokenStepInput, void>({
    name: 'createOwnershipToken',
    execute: async (input, state) => {
      // Purchase comes from the input (previous step result)
      const purchase = (input as CreateOwnershipTokenStepInput).purchase;
      const { client, listing, buyerId, amount } = state;
      
      // Only for drops
      if (!listing.is_drop || !purchase) {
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
        // But we still throw to allow compensation if needed
        throw error;
      }
    },
    compensate: async (input, output, state) => {
      // Purchase comes from the input (previous step result)
      const purchase = (input as CreateOwnershipTokenStepInput).purchase;
      
      // Compensate by deleting ownership token if it was created
      if (state.listing.is_drop && purchase) {
        try {
          await state.client.query(
            'DELETE FROM drop_ownership_tokens WHERE purchase_id = $1',
            [purchase.id]
          );
        } catch (error: any) {
          logger.warn('Failed to delete ownership token during compensation', {
            error: error?.message,
            purchaseId: purchase.id,
          });
        }
      }
    },
  });

// ============================================
// Step Factory
// ============================================

/**
 * Get all purchase transaction steps in order
 * Centralized step definition for maintainability
 * Returns saga steps ready for orchestration
 */
export function getPurchaseTransactionSteps(): SagaStep[] {
  return [
    processCreditsStep,
    recordPurchaseStep,
    updateStockStep,
    createOwnershipTokenStep,
  ];
}

