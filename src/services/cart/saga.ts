/**
 * Cart Saga/Orchestrator
 * 
 * Industry-standard saga pattern for cart operations.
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

import { CartErrorFactory, CartError } from './errors';
import type { CartOperation, CartItem, AddToCartRequest } from './types';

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

export interface CompensationFailure {
  step: string;
  error: Error;
  timestamp: Date;
}

export interface SagaContext {
  operation: CartOperation;
  status: SagaStatus;
  currentStep?: string;
  executedSteps: Array<{ step: string; result: any; timestamp: Date }>;
  metadata?: Record<string, unknown>;
  compensationFailures?: CompensationFailure[];
}

export interface SagaExecutionResult<T = any> {
  status: SagaStatus;
  result?: T;
  error?: CartError;
  executedSteps: Array<{ step: string; result: any; timestamp: Date }>;
  compensationFailures?: CompensationFailure[];
}

// ============================================
// Cart Saga Orchestrator
// ============================================

/**
 * Centralized cart saga orchestrator
 * Implements industry-standard saga pattern with state machine
 */
export class CartSaga {
  private context: SagaContext;

  constructor(
    private steps: SagaStep[],
    operation: CartOperation,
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
   * Implements compensation (rollback) for failed operations when needed
   */
  async execute(): Promise<SagaExecutionResult> {
    if (this.context.status === SagaStatus.CANCELLED) {
      return {
        status: SagaStatus.CANCELLED,
        executedSteps: this.context.executedSteps,
      };
    }

    this.context.status = SagaStatus.IN_PROGRESS;
    const results = new Map<string, any>();
    const executedWithCompensation: Array<{ step: SagaStep; result: any }> = [];

    try {
      // Execute steps sequentially
      for (const step of this.steps) {
        this.context.currentStep = step.name;

        // Validate step if validator provided
        if (step.validate) {
          const isValid = await step.validate(this.getStepInput(step), this.context);
          if (!isValid) {
            throw CartErrorFactory.unknownError(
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

        // Track steps with compensation for rollback if needed
        if (step.compensate) {
          executedWithCompensation.push({ step, result: stepResult });
        }
      }

      this.context.status = SagaStatus.COMPLETED;
      
      // Get final result from last step
      const lastStep = this.context.executedSteps[this.context.executedSteps.length - 1];
      
      return {
        status: SagaStatus.COMPLETED,
        result: lastStep?.result,
        executedSteps: this.context.executedSteps,
      };
    } catch (error) {
      this.context.status = SagaStatus.FAILED;
      
      // Compensate (rollback) executed steps in reverse order
      this.context.compensationFailures = [];
      for (let i = executedWithCompensation.length - 1; i >= 0; i--) {
        const { step, result } = executedWithCompensation[i];
        if (step.compensate) {
          try {
            await step.compensate(this.getStepInput(step), result, this.context);
          } catch (compensationError) {
            const error = compensationError instanceof Error 
              ? compensationError 
              : new Error(String(compensationError));
            
            // Track compensation failures for monitoring and retry
            this.context.compensationFailures.push({
              step: step.name,
              error,
              timestamp: new Date(),
            });
            
            // Log with context for debugging
            console.error(`Compensation failed for step ${step.name}:`, {
              error: error.message,
              step: step.name,
              operation: this.context.operation,
              executedSteps: this.context.executedSteps.length,
            });
            
            // Continue compensating other steps even if one fails
          }
        }
      }

      const cartError = error instanceof CartError 
        ? error 
        : CartErrorFactory.unknownError(error, { operation: this.context.operation });

      return {
        status: SagaStatus.FAILED,
        error: cartError,
        executedSteps: this.context.executedSteps,
        compensationFailures: this.context.compensationFailures,
      };
    }
  }

  /**
   * Execute step with retry logic
   */
  private async executeStepWithRetry(step: SagaStep): Promise<any> {
    const retryConfig = step.retry || { maxAttempts: 1, backoffMs: 0 };
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= retryConfig.maxAttempts; attempt++) {
      try {
        return await step.execute(this.getStepInput(step), this.context);
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        
        if (attempt < retryConfig.maxAttempts) {
          // Wait before retry with exponential backoff
          const backoff = retryConfig.backoffMs * Math.pow(2, attempt - 1);
          await new Promise(resolve => setTimeout(resolve, backoff));
        }
      }
    }

    throw lastError || new Error('Step execution failed');
  }

  /**
   * Get step input from context or previous step results
   */
  private getStepInput(step: SagaStep): any {
    // For now, use metadata as input
    // In a more complex saga, you might pass input through steps
    return this.context.metadata || {};
  }

  /**
   * Cancel saga execution
   */
  cancel(): void {
    this.context.status = SagaStatus.CANCELLED;
  }

  /**
   * Get saga context
   */
  getContext(): Readonly<SagaContext> {
    return { ...this.context };
  }
}

// ============================================
// Saga Builder
// ============================================

/**
 * Fluent builder for creating cart sagas
 */
export class CartSagaBuilder {
  private steps: SagaStep[] = [];
  private operation: CartOperation;
  private metadata?: Record<string, unknown>;

  private constructor(operation: CartOperation, metadata?: Record<string, unknown>) {
    this.operation = operation;
    this.metadata = metadata;
  }

  /**
   * Create a new saga builder
   */
  static create(operation: CartOperation, metadata?: Record<string, unknown>): CartSagaBuilder {
    return new CartSagaBuilder(operation, metadata);
  }

  /**
   * Add a step to the saga
   */
  addStep(step: SagaStep): CartSagaBuilder {
    this.steps.push(step);
    return this;
  }

  /**
   * Build the saga
   */
  build(): CartSaga {
    return new CartSaga(this.steps, this.operation, this.metadata);
  }
}

