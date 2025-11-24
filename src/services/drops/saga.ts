/**
 * Drops Saga/Orchestrator
 * 
 * Industry-standard saga pattern for drops operations.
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

import { DropsErrorFactory, DropsError } from './errors';
import { getDropsConfig } from './config';
import type { DropsOperation } from './types';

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
  operation: DropsOperation;
  status: SagaStatus;
  currentStep?: string;
  executedSteps: Array<{ step: string; result: any; timestamp: Date }>;
  metadata?: Record<string, unknown>;
}

export interface SagaExecutionResult<T = any> {
  status: SagaStatus;
  result?: T;
  error?: DropsError;
  executedSteps: Array<{ step: string; result: any; timestamp: Date }>;
}

// ============================================
// Drops Saga Orchestrator
// ============================================

/**
 * Centralized drops saga orchestrator
 * Implements industry-standard saga pattern with state machine
 */
export class DropsSaga {
  private context: SagaContext;

  constructor(
    private steps: SagaStep[],
    operation: DropsOperation,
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
            throw DropsErrorFactory.createUnknownError(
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
    } catch (error: unknown) {
      const dropsError = error instanceof DropsError
        ? error
        : DropsErrorFactory.fromApiError(error as Error, {
            operation: this.context.operation,
            currentStep: this.context.currentStep,
          });

      this.context.status = SagaStatus.FAILED;

      // Attempt compensation (rollback) for executed steps
      if (executedWithCompensation.length > 0) {
        await this.executeCompensation(executedWithCompensation.reverse());
      }

      return {
        status: SagaStatus.FAILED,
        error: dropsError,
        executedSteps: this.context.executedSteps,
      };
    }
  }

  /**
   * Execute compensation (rollback) for failed saga steps
   * Runs compensations in reverse order
   */
  private async executeCompensation(
    executedSteps: Array<{ step: SagaStep; result: any }>
  ): Promise<void> {
    for (const executed of executedSteps) {
      const { step, result } = executed;
      if (step.compensate) {
        try {
          const input = this.getStepInput(step);
          await step.compensate(input, result, this.context);
        } catch (compensationError) {
          // Log compensation errors but don't throw
          // Compensation failures should be logged for monitoring
          const stepName = step.name;
          console.error(
            `Compensation failed for step ${stepName}:`,
            compensationError
          );
        }
      }
    }
  }

  /**
   * Execute a single step with retry logic and exponential backoff
   * Implements industry-standard retry strategy with jitter
   */
  private async executeStepWithRetry<TInput, TOutput>(
    step: SagaStep<TInput, TOutput>
  ): Promise<TOutput> {
    const config = getDropsConfig();
    const operationRetryConfig = config.getRetryConfig(this.context.operation);
    
    // Use step-specific retry config if provided, otherwise use operation default
    const stepRetryConfig = step.retry || { 
      maxAttempts: operationRetryConfig.maxAttempts, 
      backoffMs: operationRetryConfig.baseBackoffMs 
    };
    
    let lastError: Error | undefined;

    for (let attempt = 1; attempt <= stepRetryConfig.maxAttempts; attempt++) {
      try {
        const input = this.getStepInput(step);
        return await step.execute(input, this.context);
      } catch (error: any) {
        lastError = error;

        // Don't retry if error is not retryable
        if (error instanceof DropsError && !error.retryable) {
          throw error;
        }

        // Don't retry on last attempt
        if (attempt >= stepRetryConfig.maxAttempts) {
          break;
        }

        // Calculate exponential backoff with jitter using config
        const baseBackoff = stepRetryConfig.backoffMs * Math.pow(2, attempt - 1);
        const jitter = Math.random() * operationRetryConfig.jitterFactor * baseBackoff;
        const backoffMs = Math.min(baseBackoff + jitter, operationRetryConfig.maxBackoffMs);

        await this.sleep(backoffMs);
      }
    }

    // Wrap non-DropsError in DropsError for consistency
    if (!(lastError instanceof DropsError)) {
      throw DropsErrorFactory.createUnknownError(
        lastError || new Error(`Step ${step.name} failed after ${stepRetryConfig.maxAttempts} attempts`),
        {
          step: step.name,
          operation: this.context.operation,
          attempts: stepRetryConfig.maxAttempts,
        }
      );
    }

    throw lastError;
  }

  /**
   * Get input for step execution
   */
  private getStepInput<TInput>(_step: SagaStep<TInput, any>): TInput {
    // Build input from context and previous step results
    const previousResults: Record<string, any> = {};
    
    for (const executedStep of this.context.executedSteps) {
      previousResults[executedStep.step] = executedStep.result;
    }

    // Include metadata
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
// Drops Saga Builder (Fluent API)
// ============================================

/**
 * Builder for creating drops sagas with fluent API
 * Reduces boilerplate and improves readability
 */
export class DropsSagaBuilder {
  private steps: SagaStep[] = [];
  private operation: DropsOperation;
  private metadata?: Record<string, unknown>;

  constructor(operation: DropsOperation, metadata?: Record<string, unknown>) {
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
  build(): DropsSaga {
    return new DropsSaga(this.steps, this.operation, this.metadata);
  }

  /**
   * Create a new saga builder
   */
  static create(operation: DropsOperation, metadata?: Record<string, unknown>): DropsSagaBuilder {
    return new DropsSagaBuilder(operation, metadata);
  }
}

