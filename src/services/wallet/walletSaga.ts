/**
 * Wallet Saga/Orchestrator
 * 
 * Industry-standard saga pattern for wallet operations.
 * Provides:
 * - State machine-based orchestration
 * - Retry logic with exponential backoff
 * - Error recovery strategies
 * - Clear separation of concerns
 * 
 * Industry Best Practices:
 * - Saga pattern (orchestration-based)
 * - Idempotent operations
 * - State machine transitions
 * - Error recovery strategies
 * - DRY principles
 */

import { WalletErrorFactory, WalletError, WalletErrorCode } from './errors';
import type { WalletSummary, WalletOperation, ClaimEligibility } from './types';

// ============================================
// Saga State Machine
// ============================================

export enum SagaStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

export interface SagaStep<TInput = any, TOutput = any> {
  /** Unique step identifier */
  name: string;
  
  /** Execute the step */
  execute: (input: TInput, context: SagaContext) => Promise<TOutput>;
  
  /** Compensate (rollback) the step if needed */
  compensate?: (input: TInput, output: TOutput, context: SagaContext) => Promise<void>;
  
  /** Validate step can be executed */
  validate?: (input: TInput, context: SagaContext) => Promise<boolean>;
  
  /** Retry configuration */
  retry?: {
    maxAttempts: number;
    backoffMs: number;
  };
}

export interface SagaContext {
  operation: WalletOperation;
  status: SagaStatus;
  currentStep?: string;
  executedSteps: Array<{ step: string; result: any; timestamp: Date }>;
  metadata?: Record<string, unknown>;
}

export interface SagaExecutionResult<T = any> {
  status: SagaStatus;
  result?: T;
  error?: WalletError;
  executedSteps: Array<{ step: string; result: any; timestamp: Date }>;
}

// ============================================
// Wallet Saga Orchestrator
// ============================================

/**
 * Centralized wallet saga orchestrator
 * Implements industry-standard saga pattern with state machine
 */
export class WalletSaga {
  private context: SagaContext;

  constructor(
    private steps: SagaStep[],
    operation: WalletOperation,
    metadata?: Record<string, unknown>
  ) {
    this.context = {
      operation,
      status: SagaStatus.PENDING,
      executedSteps: [],
      metadata,
    };
  }

  /**
   * Execute saga with automatic error handling and retry logic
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
          const isValid = await step.validate(this.getStepInput(step), this.context);
          if (!isValid) {
            throw WalletErrorFactory.createUnknownError(
              new Error(`Step validation failed: ${step.name}`),
              { step: step.name, operation: this.context.operation }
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
      }

      this.context.status = SagaStatus.COMPLETED;
      
      // Get final result from last step
      const lastStep = this.context.executedSteps[this.context.executedSteps.length - 1];
      
      return {
        status: SagaStatus.COMPLETED,
        result: lastStep?.result,
        executedSteps: this.context.executedSteps,
      };
    } catch (error: unknown) {
      const walletError = error instanceof WalletError 
        ? error 
        : WalletErrorFactory.fromApiError(error as Error, { 
            operation: this.context.operation,
            currentStep: this.context.currentStep,
          });

      this.context.status = SagaStatus.FAILED;

      return {
        status: SagaStatus.FAILED,
        error: walletError,
        executedSteps: this.context.executedSteps,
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
        return await step.execute(input, this.context);
      } catch (error: any) {
        lastError = error;

        if (attempt < retryConfig.maxAttempts) {
          const backoffMs = retryConfig.backoffMs * Math.pow(2, attempt - 1);
          
          // Only retry if error is retryable
          if (error instanceof WalletError && !error.retryable) {
            throw error;
          }

          await this.sleep(backoffMs);
        }
      }
    }

    throw lastError || new Error(`Step ${step.name} failed after ${retryConfig.maxAttempts} attempts`);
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
      ...previousResults,
      metadata: this.context.metadata,
    } as TInput;
  }

  /**
   * Sleep utility for retry backoff
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Cancel saga execution
   */
  cancel(): void {
    this.context.status = SagaStatus.CANCELLED;
  }

  /**
   * Get current context (for debugging/monitoring)
   */
  getContext(): Readonly<SagaContext> {
    return { ...this.context };
  }
}

// ============================================
// Wallet Saga Builder (Fluent API)
// ============================================

/**
 * Builder for creating wallet sagas with fluent API
 * Reduces boilerplate and improves readability
 */
export class WalletSagaBuilder {
  private steps: SagaStep[] = [];
  private operation: WalletOperation;
  private metadata?: Record<string, unknown>;

  constructor(operation: WalletOperation, metadata?: Record<string, unknown>) {
    this.operation = operation;
    this.metadata = metadata;
  }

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
  build(): WalletSaga {
    return new WalletSaga(this.steps, this.operation, this.metadata);
  }

  /**
   * Create a new saga builder
   */
  static create(operation: WalletOperation, metadata?: Record<string, unknown>): WalletSagaBuilder {
    return new WalletSagaBuilder(operation, metadata);
  }
}

