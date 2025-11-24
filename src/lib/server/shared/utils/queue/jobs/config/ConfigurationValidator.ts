/**
 * Configuration Validation
 * Validates queue configurations at startup to catch errors early
 */

import { QueueOptions } from '../../types';
import logger from '../../../../utils/logger';

/**
 * Configuration validation result
 */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Configuration Validator
 * Validates queue configurations for correctness
 */
export class ConfigurationValidator {
  /**
   * Validate queue options
   */
  static validate(options: QueueOptions, queueName: string): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validate concurrency
    if (options.concurrency !== undefined) {
      if (typeof options.concurrency !== 'number' || options.concurrency < 1) {
        errors.push(`Concurrency must be a positive number, got: ${options.concurrency}`);
      } else if (options.concurrency > 100) {
        warnings.push(`High concurrency (${options.concurrency}) may impact performance`);
      }
    }

    // Validate maxAttempts
    if (options.maxAttempts !== undefined) {
      if (typeof options.maxAttempts !== 'number' || options.maxAttempts < 1) {
        errors.push(`maxAttempts must be a positive number, got: ${options.maxAttempts}`);
      }
    }

    // Validate retryDelay
    if (options.retryDelay !== undefined) {
      if (typeof options.retryDelay !== 'number' || options.retryDelay < 0) {
        errors.push(`retryDelay must be a non-negative number, got: ${options.retryDelay}`);
      }
    }

    // Validate timeout
    if (options.defaultTimeout !== undefined) {
      if (typeof options.defaultTimeout !== 'number' || options.defaultTimeout < 0) {
        errors.push(`defaultTimeout must be a non-negative number, got: ${options.defaultTimeout}`);
      } else if (options.defaultTimeout > 3600000) {
        warnings.push(`Very long timeout (${options.defaultTimeout}ms) may cause resource issues`);
      }
    }

    // Validate rate limit
    if (options.rateLimit) {
      if (!options.rateLimit.max || options.rateLimit.max < 1) {
        errors.push(`rateLimit.max must be a positive number, got: ${options.rateLimit.max}`);
      }
      if (!options.rateLimit.window || options.rateLimit.window < 1) {
        errors.push(`rateLimit.window must be a positive number, got: ${options.rateLimit.window}`);
      }
    }

    // Validate circuit breaker
    if (options.circuitBreaker) {
      if (!options.circuitBreaker.failureThreshold || options.circuitBreaker.failureThreshold < 1) {
        errors.push(`circuitBreaker.failureThreshold must be a positive number`);
      }
      if (!options.circuitBreaker.resetTimeout || options.circuitBreaker.resetTimeout < 0) {
        errors.push(`circuitBreaker.resetTimeout must be a non-negative number`);
      }
    }

    // Validate deduplication
    if (options.deduplication) {
      if (options.deduplication.enabled && options.deduplication.ttl !== undefined) {
        if (options.deduplication.ttl < 0) {
          errors.push(`deduplication.ttl must be a non-negative number`);
        }
      }
    }

    // Validate maxQueueSize
    if (options.maxQueueSize !== undefined) {
      if (typeof options.maxQueueSize !== 'number' || options.maxQueueSize < 1) {
        errors.push(`maxQueueSize must be a positive number, got: ${options.maxQueueSize}`);
      } else if (options.maxQueueSize > 100000) {
        warnings.push(`Very large queue size (${options.maxQueueSize}) may cause memory issues`);
      }
    }

    const valid = errors.length === 0;

    if (!valid) {
      logger.error(`Configuration validation failed for queue "${queueName}"`, {
        queueName,
        errors,
        warnings,
      });
    } else if (warnings.length > 0) {
      logger.warn(`Configuration warnings for queue "${queueName}"`, {
        queueName,
        warnings,
      });
    }

    return { valid, errors, warnings };
  }

  /**
   * Validate all configurations
   */
  static validateAll(
    configurations: Map<string, QueueOptions>
  ): { valid: boolean; results: Map<string, ValidationResult> } {
    const results = new Map<string, ValidationResult>();
    let allValid = true;

    for (const [queueName, options] of configurations) {
      const result = this.validate(options, queueName);
      results.set(queueName, result);
      if (!result.valid) {
        allValid = false;
      }
    }

    return { valid: allValid, results };
  }
}

