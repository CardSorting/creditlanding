/**
 * Transaction Step Builder
 * 
 * Reusable builder for creating transaction steps with consistent patterns.
 * Reduces boilerplate and ensures all steps follow the same structure.
 * 
 * Industry Best Practices:
 * - DRY principles
 * - Consistent step structure
 * - Reusable patterns
 * - Type safety
 */

import { PoolClient } from 'pg';
import logger from '../../../shared/utils/logger';
import { TransactionErrorFactory } from './transactionErrors';
import type { TransactionState } from './transactionState';
import type { SagaStep } from './sagaOrchestrator';

// ============================================
// Step Builder Types
// ============================================

export interface StepConfig<TInput = any, TOutput = any> {
  name: string;
  execute: (input: TInput, state: TransactionState) => Promise<TOutput>;
  compensate?: (input: TInput, output: TOutput, state: TransactionState) => Promise<void>;
  validate?: (input: TInput, state: TransactionState) => Promise<boolean>;
  retry?: {
    maxAttempts: number;
    backoffMs: number;
  };
}

// ============================================
// Step Builder
// ============================================

/**
 * Builder for creating saga steps with consistent structure
 * Reduces boilerplate and ensures best practices
 */
export class TransactionStepBuilder {
  /**
   * Create a step with execute function
   */
  static create<TInput = any, TOutput = any>(
    config: StepConfig<TInput, TOutput>
  ): SagaStep<TInput, TOutput> {
    return {
      name: config.name,
      execute: async (input: TInput, state: TransactionState) => {
        try {
          logger.debug(`Executing step: ${config.name}`, {
            step: config.name,
            listingId: state.listing.id,
            buyerId: state.buyerId,
          });

          const result = await config.execute(input, state);

          logger.debug(`Step completed: ${config.name}`, {
            step: config.name,
            listingId: state.listing.id,
          });

          return result;
        } catch (error: any) {
          logger.error(`Step failed: ${config.name}`, {
            step: config.name,
            error: error?.message,
            listingId: state.listing.id,
            buyerId: state.buyerId,
          });

          throw TransactionErrorFactory.createTransactionProcessingError(
            config.name,
            error
          );
        }
      },
      compensate: config.compensate
        ? async (input: TInput, output: TOutput, state: TransactionState) => {
            try {
              logger.debug(`Compensating step: ${config.name}`, {
                step: config.name,
                listingId: state.listing.id,
              });

              await config.compensate!(input, output, state);

              logger.debug(`Step compensated: ${config.name}`, {
                step: config.name,
              });
            } catch (error: any) {
              logger.error(`Compensation failed for step: ${config.name}`, {
                step: config.name,
                error: error?.message,
              });
              // Re-throw to allow orchestrator to track compensation failures
              throw error;
            }
          }
        : undefined,
      validate: config.validate,
      retry: config.retry,
    };
  }

  /**
   * Create a read-only step (no compensation needed)
   */
  static createReadOnly<TInput = any, TOutput = any>(
    name: string,
    execute: (input: TInput, state: TransactionState) => Promise<TOutput>
  ): SagaStep<TInput, TOutput> {
    return this.create({
      name,
      execute,
      // No compensation for read-only steps
    });
  }

  /**
   * Create a step with validation
   */
  static createWithValidation<TInput = any, TOutput = any>(
    config: StepConfig<TInput, TOutput> & {
      validate: (input: TInput, state: TransactionState) => Promise<boolean>;
    }
  ): SagaStep<TInput, TOutput> {
    return this.create(config);
  }
}

