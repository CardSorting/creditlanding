/**
 * Operation Pipeline
 * Unified pipeline pattern for executing operations with consistent handling
 * Single source of truth for operation execution flow
 * 
 * Principles:
 * - Pipeline Pattern: Clear, composable operation flow
 * - Single Source of Truth: All operation logic in one place
 * - DRY: No duplication of operation patterns
 */

import { AvatarGenerationOperationExecutor, type OperationContext, type OperationResult } from '../avatarGenerationServiceFactory';
import { avatarGenerationMetrics } from '../avatarGenerationMetrics';
import {
  logError,
  logInfo,
  logDebug,
  formatDuration,
  calculateProgress,
  type ErrorContext,
} from '../avatarGenerationHelpers';

/**
 * Pipeline stage interface
 */
export interface PipelineStage<TInput, TOutput> {
  name: string;
  execute: (input: TInput, context: PipelineContext) => Promise<TOutput>;
  onError?: (error: Error, input: TInput, context: PipelineContext) => Promise<boolean>; // Return true to continue
}

/**
 * Pipeline context for tracking state through stages
 */
export interface PipelineContext {
  listingId?: string;
  tokenNumber?: number;
  startTime: number;
  stageResults: Map<string, any>;
  metadata: Record<string, any>;
}

/**
 * Pipeline result
 */
export interface PipelineResult<TOutput> {
  result: TOutput;
  stages: Array<{
    name: string;
    duration: number;
    success: boolean;
    error?: string;
  }>;
  totalDuration: number;
  success: boolean;
}

/**
 * Unified Operation Pipeline
 * Executes operations through a series of stages with consistent error handling
 */
export class OperationPipeline {
  /**
   * Execute a pipeline of operations
   */
  static async executePipeline<TInput, TOutput>(
    stages: PipelineStage<any, any>[],
    initialInput: TInput,
    context: Partial<PipelineContext>
  ): Promise<PipelineResult<TOutput>> {
    const pipelineContext: PipelineContext = {
      ...context,
      startTime: Date.now(),
      stageResults: new Map(),
      metadata: context.metadata || {},
    };

    const stageResults: Array<{ name: string; duration: number; success: boolean; error?: string }> = [];
    let currentInput: any = initialInput;

    for (const stage of stages) {
      const stageStartTime = Date.now();
      
      try {
        logDebug(`Executing pipeline stage: ${stage.name}`, {
          listingId: pipelineContext.listingId,
          tokenNumber: pipelineContext.tokenNumber,
        });

        const result = await stage.execute(currentInput, pipelineContext);
        
        const duration = Date.now() - stageStartTime;
        stageResults.push({
          name: stage.name,
          duration,
          success: true,
        });

        // Store result for next stage
        pipelineContext.stageResults.set(stage.name, result);
        currentInput = result;

        logDebug(`Pipeline stage completed: ${stage.name}`, {
          listingId: pipelineContext.listingId,
          tokenNumber: pipelineContext.tokenNumber,
          duration: formatDuration(duration),
        });

      } catch (error) {
        const duration = Date.now() - stageStartTime;
        const errorMessage = error instanceof Error ? error.message : String(error);

        stageResults.push({
          name: stage.name,
          duration,
          success: false,
          error: errorMessage,
        });

        logError(`Pipeline stage failed: ${stage.name}`, error, {
          listingId: pipelineContext.listingId,
          tokenNumber: pipelineContext.tokenNumber,
        });

        // Check if stage has error handler
        if (stage.onError) {
          const shouldContinue = await stage.onError(error as Error, currentInput, pipelineContext);
          if (shouldContinue) {
            logDebug(`Pipeline continuing after stage error: ${stage.name}`, {
              listingId: pipelineContext.listingId,
            });
            continue;
          }
        }

        // Pipeline failed
        return {
          result: undefined as TOutput,
          stages: stageResults,
          totalDuration: Date.now() - pipelineContext.startTime,
          success: false,
        };
      }
    }

    return {
      result: currentInput as TOutput,
      stages: stageResults,
      totalDuration: Date.now() - pipelineContext.startTime,
      success: true,
    };
  }

  /**
   * Create a protected operation stage (with circuit breaker, retry, metrics)
   */
  static createProtectedStage<TInput, TOutput>(
    name: string,
    operation: (input: TInput, context: PipelineContext) => Promise<TOutput>,
    operationContext: Partial<OperationContext>
  ): PipelineStage<TInput, TOutput> {
    return {
      name,
      execute: async (input: TInput, pipelineContext: PipelineContext): Promise<TOutput> => {
        const executor = AvatarGenerationOperationExecutor;
        const result = await executor.executeOperation(
          async () => operation(input, pipelineContext),
          input,
          {
            ...operationContext,
            listingId: pipelineContext.listingId,
            tokenNumber: pipelineContext.tokenNumber,
          }
        );

        if (!result.success || !result.result) {
          throw result.error || new Error(`Operation ${name} failed`);
        }

        return result.result;
      },
    };
  }

  /**
   * Create a simple operation stage (no protection patterns)
   */
  static createSimpleStage<TInput, TOutput>(
    name: string,
    operation: (input: TInput, context: PipelineContext) => Promise<TOutput>,
    onError?: (error: Error, input: TInput, context: PipelineContext) => Promise<boolean>
  ): PipelineStage<TInput, TOutput> {
    return {
      name,
      execute: operation,
      onError,
    };
  }
}

