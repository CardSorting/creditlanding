/**
 * Centralized Error Handling System
 * Provides error classification, handling strategies, and recovery mechanisms
 */

import logger from '../../../../utils/logger';
import { JobProcessorError, JobValidationError, JobTimeoutError } from '../BaseJobProcessor';

/**
 * Error severity levels
 */
export enum ErrorSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

/**
 * Error categories for classification
 */
export enum ErrorCategory {
  VALIDATION = 'validation',
  NETWORK = 'network',
  TIMEOUT = 'timeout',
  PERMISSION = 'permission',
  RESOURCE = 'resource',
  BUSINESS_LOGIC = 'business_logic',
  EXTERNAL_SERVICE = 'external_service',
  UNKNOWN = 'unknown',
}

/**
 * Error handling strategy
 */
export interface ErrorHandlingStrategy {
  /** Whether to retry the operation */
  retryable: boolean;
  /** Maximum retry attempts */
  maxRetries?: number;
  /** Retry delay in milliseconds */
  retryDelay?: number;
  /** Whether to log the error */
  shouldLog: boolean;
  /** Error severity */
  severity: ErrorSeverity;
  /** Whether to notify external systems */
  notify?: boolean;
  /** Custom recovery function */
  recover?: (error: unknown, context: any) => Promise<void> | void;
}

/**
 * Error classification result
 */
export interface ErrorClassification {
  category: ErrorCategory;
  severity: ErrorSeverity;
  strategy: ErrorHandlingStrategy;
  message: string;
  retryable: boolean;
}

/**
 * Centralized Error Handler
 * Classifies errors and provides handling strategies
 */
export class ErrorHandler {
  /**
   * Classify an error and determine handling strategy
   */
  static classify(error: unknown, context?: { jobId?: string; operation?: string }): ErrorClassification {
    // Handle known error types
    if (error instanceof JobValidationError) {
      return {
        category: ErrorCategory.VALIDATION,
        severity: ErrorSeverity.MEDIUM,
        strategy: {
          retryable: false,
          shouldLog: true,
          severity: ErrorSeverity.MEDIUM,
        },
        message: error.message,
        retryable: false,
      };
    }

    if (error instanceof JobTimeoutError) {
      return {
        category: ErrorCategory.TIMEOUT,
        severity: ErrorSeverity.HIGH,
        strategy: {
          retryable: true,
          maxRetries: 3,
          retryDelay: 5000,
          shouldLog: true,
          severity: ErrorSeverity.HIGH,
        },
        message: error.message,
        retryable: true,
      };
    }

    if (error instanceof JobProcessorError) {
      return {
        category: ErrorCategory.BUSINESS_LOGIC,
        severity: error.retryable ? ErrorSeverity.MEDIUM : ErrorSeverity.HIGH,
        strategy: {
          retryable: error.retryable,
          shouldLog: true,
          severity: error.retryable ? ErrorSeverity.MEDIUM : ErrorSeverity.HIGH,
        },
        message: error.message,
        retryable: error.retryable,
      };
    }

    // Handle standard Error objects
    if (error instanceof Error) {
      return this.classifyStandardError(error, context);
    }

    // Unknown error type
    return {
      category: ErrorCategory.UNKNOWN,
      severity: ErrorSeverity.HIGH,
      strategy: {
        retryable: false,
        shouldLog: true,
        severity: ErrorSeverity.HIGH,
        notify: true,
      },
      message: String(error),
      retryable: false,
    };
  }

  /**
   * Classify standard Error objects
   */
  private static classifyStandardError(error: Error, context?: { jobId?: string; operation?: string }): ErrorClassification {
    const message = error.message.toLowerCase();
    const stack = error.stack?.toLowerCase() || '';

    // Network errors
    if (
      message.includes('network') ||
      message.includes('econnrefused') ||
      message.includes('etimedout') ||
      message.includes('enotfound') ||
      message.includes('socket')
    ) {
      return {
        category: ErrorCategory.NETWORK,
        severity: ErrorSeverity.MEDIUM,
        strategy: {
          retryable: true,
          maxRetries: 5,
          retryDelay: 2000,
          shouldLog: true,
          severity: ErrorSeverity.MEDIUM,
        },
        message: error.message,
        retryable: true,
      };
    }

    // Timeout errors
    if (message.includes('timeout') || message.includes('timed out')) {
      return {
        category: ErrorCategory.TIMEOUT,
        severity: ErrorSeverity.HIGH,
        strategy: {
          retryable: true,
          maxRetries: 3,
          retryDelay: 5000,
          shouldLog: true,
          severity: ErrorSeverity.HIGH,
        },
        message: error.message,
        retryable: true,
      };
    }

    // Permission errors
    if (
      message.includes('permission') ||
      message.includes('unauthorized') ||
      message.includes('forbidden') ||
      message.includes('access denied')
    ) {
      return {
        category: ErrorCategory.PERMISSION,
        severity: ErrorSeverity.HIGH,
        strategy: {
          retryable: false,
          shouldLog: true,
          severity: ErrorSeverity.HIGH,
          notify: true,
        },
        message: error.message,
        retryable: false,
      };
    }

    // Resource errors
    if (
      message.includes('resource') ||
      message.includes('memory') ||
      message.includes('disk') ||
      message.includes('quota')
    ) {
      return {
        category: ErrorCategory.RESOURCE,
        severity: ErrorSeverity.CRITICAL,
        strategy: {
          retryable: false,
          shouldLog: true,
          severity: ErrorSeverity.CRITICAL,
          notify: true,
        },
        message: error.message,
        retryable: false,
      };
    }

    // External service errors
    if (
      message.includes('api') ||
      message.includes('service unavailable') ||
      message.includes('503') ||
      message.includes('502') ||
      message.includes('500')
    ) {
      return {
        category: ErrorCategory.EXTERNAL_SERVICE,
        severity: ErrorSeverity.MEDIUM,
        strategy: {
          retryable: true,
          maxRetries: 3,
          retryDelay: 3000,
          shouldLog: true,
          severity: ErrorSeverity.MEDIUM,
        },
        message: error.message,
        retryable: true,
      };
    }

    // Default classification
    return {
      category: ErrorCategory.UNKNOWN,
      severity: ErrorSeverity.MEDIUM,
      strategy: {
        retryable: false,
        shouldLog: true,
        severity: ErrorSeverity.MEDIUM,
      },
      message: error.message,
      retryable: false,
    };
  }

  /**
   * Handle an error with appropriate strategy
   */
  static async handle(
    error: unknown,
    context: { jobId?: string; operation?: string; jobName?: string }
  ): Promise<{ shouldRetry: boolean; handled: boolean }> {
    const classification = this.classify(error, context);

    // Log error if strategy requires it
    if (classification.strategy.shouldLog) {
      const logLevel = this.getLogLevel(classification.severity);
      logger[logLevel]('Error handled', {
        category: classification.category,
        severity: classification.severity,
        message: classification.message,
        jobId: context.jobId,
        operation: context.operation,
        jobName: context.jobName,
        retryable: classification.retryable,
      });
    }

    // Execute recovery if provided
    if (classification.strategy.recover) {
      try {
        await classification.strategy.recover(error, context);
      } catch (recoveryError) {
        logger.error('Error recovery failed', {
          originalError: classification.message,
          recoveryError: recoveryError instanceof Error ? recoveryError.message : String(recoveryError),
          jobId: context.jobId,
        });
      }
    }

    // Notify external systems if required
    if (classification.strategy.notify && classification.severity === ErrorSeverity.CRITICAL) {
      // TODO: Implement external notification (e.g., Sentry, PagerDuty)
      logger.warn('Critical error notification required', {
        category: classification.category,
        message: classification.message,
        jobId: context.jobId,
      });
    }

    return {
      shouldRetry: classification.retryable && classification.strategy.retryable,
      handled: true,
    };
  }

  /**
   * Get appropriate log level for severity
   */
  private static getLogLevel(severity: ErrorSeverity): 'debug' | 'info' | 'warn' | 'error' {
    switch (severity) {
      case ErrorSeverity.LOW:
        return 'debug';
      case ErrorSeverity.MEDIUM:
        return 'info';
      case ErrorSeverity.HIGH:
        return 'warn';
      case ErrorSeverity.CRITICAL:
        return 'error';
      default:
        return 'error';
    }
  }

  /**
   * Extract error information safely
   */
  static extractErrorInfo(error: unknown): { message: string; stack?: string; name?: string } {
    if (error instanceof Error) {
      return {
        message: error.message,
        stack: error.stack,
        name: error.name,
      };
    }

    return {
      message: String(error),
    };
  }
}

