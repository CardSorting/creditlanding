/**
 * Saga Orchestrator
 * 
 * Industry-standard Saga pattern implementation for distributed transactions.
 * Provides:
 * - State machine-based orchestration
 * - Compensating transactions for rollback
 * - Retry logic with exponential backoff
 * - Transaction state persistence
 * - Clear separation of concerns
 * 
 * Industry Best Practices:
 * - Saga pattern (orchestration-based)
 * - Compensating transactions
 * - Idempotent operations
 * - State machine transitions
 * - Error recovery strategies
 */

import { PoolClient } from 'pg';
import logger from '../../../shared/utils/logger';
import type { TransactionState } from './transactionState';
import { TransactionErrorFactory } from './transactionErrors';

// ============================================
// Saga State Machine
// ============================================

export enum SagaStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  COMPENSATING = 'compensating',
  COMPENSATED = 'compensated',
  FAILED = 'failed',
}

export interface SagaStep<TInput = any, TOutput = any> {
  /** Unique step identifier */
  name: string;
  
  /** Execute the step */
  execute: (input: TInput, state: TransactionState) => Promise<TOutput>;
  
  /** Compensate (rollback) the step */
  compensate?: (input: TInput, output: TOutput, state: TransactionState) => Promise<void>;
  
  /** Validate step can be executed */
  validate?: (input: TInput, state: TransactionState) => Promise<boolean>;
  
  /** Retry configuration */
  retry?: {
    maxAttempts: number;
    backoffMs: number;
  };
}

export interface SagaExecutionResult {
  status: SagaStatus;
  state: TransactionState;
  results: Map<string, any>;
  error?: Error;
  compensationResults?: Map<string, any>;
}

export interface SagaContext {
  client: PoolClient;
  state: TransactionState;
  status: SagaStatus;
  currentStep?: string;
  executedSteps: Array<{ step: string; result: any; timestamp: Date }>;
  compensationResults: Map<string, any>;
}

// ============================================
// Saga Orchestrator
// ============================================

/**
 * Centralized Saga orchestrator for transaction processing
 * Implements industry-standard saga pattern with state machine
 */
export class SagaOrchestrator {
  private context: SagaContext;

  constructor(
    private steps: SagaStep[],
    initialState: TransactionState
  ) {
    this.context = {
      client: initialState.client,
      state: initialState,
      status: SagaStatus.PENDING,
      executedSteps: [],
      compensationResults: new Map(),
    };
  }

  /**
   * Execute saga with automatic compensation on failure
   */
  async execute(): Promise<SagaExecutionResult> {
    this.context.status = SagaStatus.IN_PROGRESS;
    const results = new Map<string, any>();

    try {
      // Execute steps sequentially
      for (const step of this.steps) {
        this.context.currentStep = step.name;

        // Validate step if validator provided
        if (step.validate) {
          const isValid = await step.validate(this.getStepInput(step), this.context.state);
          if (!isValid) {
            throw TransactionErrorFactory.createTransactionProcessingError(
              step.name,
              new Error(`Step validation failed: ${step.name}`)
            );
          }
        }

        // Execute step with retry logic
        const stepResult = await this.executeStepWithRetry(step);
        
        results.set(step.name, stepResult);
        this.context.executedSteps.push({
          step: step.name,
          result: stepResult,
          timestamp: new Date(),
        });

        // Update state with step result
        this.context.state = this.updateStateWithResult(step.name, stepResult);
      }

      this.context.status = SagaStatus.COMPLETED;
      
      return {
        status: SagaStatus.COMPLETED,
        state: this.context.state,
        results,
      };
    } catch (error: any) {
      logger.error('Saga execution failed', {
        error: error?.message,
        currentStep: this.context.currentStep,
        executedSteps: this.context.executedSteps.map(s => s.step),
      });

      // Compensate executed steps
      const compensationResults = await this.compensate();

      this.context.status = SagaStatus.FAILED;

      return {
        status: SagaStatus.FAILED,
        state: this.context.state,
        results,
        error,
        compensationResults,
      };
    }
  }

  /**
   * Execute a single step with retry logic
   */
  private async executeStepWithRetry<TInput, TOutput>(
    step: SagaStep<TInput, TOutput>
  ): Promise<TOutput> {
    const retryConfig = step.retry || { maxAttempts: 1, backoffMs: 0 };
    let lastError: Error | undefined;

    for (let attempt = 1; attempt <= retryConfig.maxAttempts; attempt++) {
      try {
        const input = this.getStepInput(step);
        return await step.execute(input, this.context.state);
      } catch (error: any) {
        lastError = error;

        if (attempt < retryConfig.maxAttempts) {
          const backoffMs = retryConfig.backoffMs * Math.pow(2, attempt - 1);
          logger.warn(`Step ${step.name} failed, retrying`, {
            attempt,
            maxAttempts: retryConfig.maxAttempts,
            backoffMs,
            error: error?.message,
          });

          await this.sleep(backoffMs);
        }
      }
    }

    throw lastError || new Error(`Step ${step.name} failed after ${retryConfig.maxAttempts} attempts`);
  }

  /**
   * Compensate all executed steps in reverse order
   */
  private async compensate(): Promise<Map<string, any>> {
    this.context.status = SagaStatus.COMPENSATING;
    const compensationResults = new Map<string, any>();

    // Compensate in reverse order
    for (let i = this.context.executedSteps.length - 1; i >= 0; i--) {
      const executedStep = this.context.executedSteps[i];
      const step = this.steps.find(s => s.name === executedStep.step);

      if (!step || !step.compensate) {
        continue;
      }

      try {
        const input = this.getStepInput(step);
        await step.compensate(input, executedStep.result, this.context.state);
        
        compensationResults.set(step.name, { success: true });
      } catch (error: any) {
        logger.error(`Failed to compensate step ${step.name}`, {
          error: error?.message,
          step: step.name,
        });

        compensationResults.set(step.name, {
          success: false,
          error: error?.message,
        });
      }
    }

    this.context.status = SagaStatus.COMPENSATED;
    this.context.compensationResults = compensationResults;

    return compensationResults;
  }

  /**
   * Get input for step execution
   */
  private getStepInput<TInput>(step: SagaStep<TInput, any>): TInput {
    // Build input from context and previous step results
    const previousResults: Record<string, any> = {};
    
    for (const executedStep of this.context.executedSteps) {
      previousResults[executedStep.step] = executedStep.result;
    }

    return {
      ...this.context.state,
      ...previousResults,
    } as TInput;
  }

  /**
   * Update state with step result
   * Stores step results in state for subsequent steps to access
   */
  private updateStateWithResult(stepName: string, result: any): TransactionState {
    // Immutable state update with step results
    return {
      ...this.context.state,
      stepResults: {
        ...this.context.state.stepResults,
        [stepName]: result,
      },
    };
  }

  /**
   * Sleep utility for retry backoff
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get current context (for debugging/monitoring)
   */
  getContext(): Readonly<SagaContext> {
    return { ...this.context };
  }
}

// ============================================
// Saga Builder (Fluent API)
// ============================================

/**
 * Builder for creating saga orchestrators with fluent API
 * Reduces boilerplate and improves readability
 */
export class SagaBuilder {
  private steps: SagaStep[] = [];

  /**
   * Add a step to the saga
   */
  addStep<TInput, TOutput>(step: SagaStep<TInput, TOutput>): this {
    this.steps.push(step);
    return this;
  }

  /**
   * Build the saga orchestrator
   */
  build(initialState: TransactionState): SagaOrchestrator {
    return new SagaOrchestrator(this.steps, initialState);
  }

  /**
   * Create a new saga builder
   */
  static create(): SagaBuilder {
    return new SagaBuilder();
  }
}

