/**
 * Base Service
 * Abstract base class for all queue services
 * Provides common functionality and reduces boilerplate
 * 
 * Architecture: Template method pattern for service layer consistency
 * Benefits: DRY principle, consistent error handling, unified logging, centralized utilities
 */

import { QueueState } from './QueueState';
import { EventManager } from './EventManager';
import { QueueMetrics, Job } from '../types';
import { BaseServiceConfig } from '../config/ServiceConfig';
import logger from '../../logger';

/**
 * Operation execution result
 */
export interface OperationResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp?: Date;
}

/**
 * Base Service
 * Abstract base class providing common functionality for all services
 * Implements template method pattern for consistent service behavior
 */
export abstract class BaseService<T = any> {
  constructor(
    protected readonly state: QueueState<T>,
    protected readonly events: EventManager,
    protected readonly metrics: QueueMetrics,
    protected readonly config: BaseServiceConfig
  ) {
    this.logDebug(`${this.getServiceName()} initialized`, {
      enableMetrics: config.enableMetrics,
      enableDebug: config.enableDebug,
    });
  }

  /**
   * Get service name for logging
   */
  protected getServiceName(): string {
    return this.config.serviceName || this.constructor.name;
  }

  /**
   * Safely execute an async operation with error handling and logging
   */
  protected async safeExecute<R>(
    operation: () => Promise<R>,
    errorContext: { operation: string; jobId?: string; [key: string]: any }
  ): Promise<OperationResult<R>> {
    const startTime = Date.now();
    try {
      const result = await operation();
      const duration = Date.now() - startTime;
      
      this.logDebug(`${errorContext.operation} completed`, {
        ...errorContext,
        duration,
        service: this.getServiceName(),
      });

      return {
        success: true,
        data: result,
        timestamp: new Date(),
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      this.logError(`Error in ${errorContext.operation}`, {
        ...errorContext,
        error: errorMessage,
        duration,
        service: this.getServiceName(),
      });

      return {
        success: false,
        error: errorMessage,
        timestamp: new Date(),
      };
    }
  }

  /**
   * Safely execute a synchronous operation with error handling
   */
  protected safeExecuteSync<R>(
    operation: () => R,
    errorContext: { operation: string; jobId?: string; [key: string]: any }
  ): OperationResult<R> {
    try {
      const result = operation();
      
      this.logDebug(`${errorContext.operation} completed`, {
        ...errorContext,
        service: this.getServiceName(),
      });

      return {
        success: true,
        data: result,
        timestamp: new Date(),
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      this.logError(`Error in ${errorContext.operation}`, {
        ...errorContext,
        error: errorMessage,
        service: this.getServiceName(),
      });

      return {
        success: false,
        error: errorMessage,
        timestamp: new Date(),
      };
    }
  }

  /**
   * Execute with retry logic
   */
  protected async executeWithRetry<R>(
    operation: () => Promise<R>,
    options: {
      maxAttempts: number;
      delay: number;
      backoff?: boolean;
      context?: Record<string, any>;
    }
  ): Promise<OperationResult<R>> {
    let lastError: string = '';
    
    for (let attempt = 1; attempt <= options.maxAttempts; attempt++) {
      const result = await this.safeExecute(operation, {
        operation: 'executeWithRetry',
        attempt,
        maxAttempts: options.maxAttempts,
        ...options.context,
      });

      if (result.success) {
        return result;
      }

      lastError = result.error || 'Unknown error';
      
      if (attempt < options.maxAttempts) {
        const delay = options.backoff 
          ? options.delay * Math.pow(2, attempt - 1)
          : options.delay;
        
        this.logWarn(`Retrying after ${delay}ms`, {
          attempt,
          maxAttempts: options.maxAttempts,
          lastError,
        });
        
        await this.sleep(delay);
      }
    }

    return {
      success: false,
      error: `Failed after ${options.maxAttempts} attempts: ${lastError}`,
      timestamp: new Date(),
    };
  }

  /**
   * Update metrics if enabled
   */
  protected updateMetrics(updater: (metrics: QueueMetrics) => void): void {
    if (this.config.enableMetrics) {
      updater(this.metrics);
    }
  }

  /**
   * Increment a metric counter
   */
  protected incrementMetric(metric: keyof QueueMetrics, amount: number = 1): void {
    if (this.config.enableMetrics) {
      (this.metrics[metric] as number) += amount;
    }
  }

  /**
   * Log debug information (only if debug enabled)
   */
  protected logDebug(message: string, context?: Record<string, any>): void {
    if (this.config.enableDebug) {
      logger.debug(`[${this.getServiceName()}] ${message}`, context);
    }
  }

  /**
   * Log info information
   */
  protected logInfo(message: string, context?: Record<string, any>): void {
    logger.info(`[${this.getServiceName()}] ${message}`, context);
  }

  /**
   * Log warning information
   */
  protected logWarn(message: string, context?: Record<string, any>): void {
    logger.warn(`[${this.getServiceName()}] ${message}`, context);
  }

  /**
   * Log error information
   */
  protected logError(message: string, context?: Record<string, any>): void {
    logger.error(`[${this.getServiceName()}] ${message}`, context);
  }

  /**
   * Sleep for specified milliseconds
   */
  protected sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Validate job exists
   */
  protected validateJobExists(jobId: string): Job<T> | null {
    const job = this.state.getJob(jobId);
    if (!job) {
      this.logError('Job not found', { jobId });
      return null;
    }
    return job;
  }

  /**
   * Get state accessor
   */
  protected getState(): QueueState<T> {
    return this.state;
  }

  /**
   * Get events accessor
   */
  protected getEvents(): EventManager {
    return this.events;
  }

  /**
   * Get metrics accessor
   */
  protected getMetrics(): QueueMetrics {
    return this.metrics;
  }

  /**
   * Get config accessor
   */
  protected getConfig(): BaseServiceConfig {
    return this.config;
  }
}

