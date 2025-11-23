/**
 * Base Service
 * Abstract base class for all queue services
 * Provides common functionality and reduces boilerplate
 * 
 * Architecture: Template method pattern for service layer consistency
 * Benefits: DRY principle, consistent error handling, unified logging
 */

import { QueueState } from './QueueState';
import { EventManager } from './EventManager';
import { QueueMetrics } from '../types';
import logger from '../../logger';

/**
 * Base service configuration
 */
export interface BaseServiceConfig {
  enableMetrics: boolean;
}

/**
 * Base Service
 * Abstract base class providing common functionality for all services
 */
export abstract class BaseService<T = any> {
  constructor(
    protected readonly state: QueueState<T>,
    protected readonly events: EventManager,
    protected readonly metrics: QueueMetrics,
    protected readonly config: BaseServiceConfig
  ) {}

  /**
   * Safely execute an operation with error handling
   */
  protected async safeExecute<R>(
    operation: () => Promise<R>,
    errorContext: { operation: string; jobId?: string; [key: string]: any }
  ): Promise<R | null> {
    try {
      return await operation();
    } catch (error) {
      logger.error(`Error in ${errorContext.operation}`, {
        ...errorContext,
        error: error instanceof Error ? error.message : String(error),
      });
      return null;
    }
  }

  /**
   * Safely execute a synchronous operation with error handling
   */
  protected safeExecuteSync<R>(
    operation: () => R,
    errorContext: { operation: string; jobId?: string; [key: string]: any }
  ): R | null {
    try {
      return operation();
    } catch (error) {
      logger.error(`Error in ${errorContext.operation}`, {
        ...errorContext,
        error: error instanceof Error ? error.message : String(error),
      });
      return null;
    }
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
   * Log debug information
   */
  protected logDebug(message: string, context?: Record<string, any>): void {
    logger.debug(message, context);
  }

  /**
   * Log info information
   */
  protected logInfo(message: string, context?: Record<string, any>): void {
    logger.info(message, context);
  }

  /**
   * Log warning information
   */
  protected logWarn(message: string, context?: Record<string, any>): void {
    logger.warn(message, context);
  }

  /**
   * Log error information
   */
  protected logError(message: string, context?: Record<string, any>): void {
    logger.error(message, context);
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
}

