/**
 * Validation Helper
 * Centralized validation utilities for queue operations
 * Single source of truth for validation logic
 * 
 * Architecture: Validation utilities with comprehensive type guards
 * Benefits: DRY principle, consistent validation, better type safety
 */

import { Job, JobAddOptions, QueueOptions } from '../types';
import { LIMITS, ALLOWED_TRANSITIONS } from '../constants';

/**
 * Validation result
 */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Validation Helper
 * Provides comprehensive validation for all queue operations
 */
export class ValidationHelper {
  /**
   * Validate job name
   */
  static validateJobName(name: string): ValidationResult {
    const errors: string[] = [];
    
    if (!name || name.trim().length === 0) {
      errors.push('Job name cannot be empty');
    }
    
    if (name.length > LIMITS.MAX_JOB_NAME_LENGTH) {
      errors.push(`Job name exceeds maximum length of ${LIMITS.MAX_JOB_NAME_LENGTH}`);
    }
    
    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Validate job options
   */
  static validateJobOptions(options: JobAddOptions): ValidationResult {
    const errors: string[] = [];
    
    if (options.maxAttempts !== undefined && options.maxAttempts < 1) {
      errors.push('maxAttempts must be at least 1');
    }
    
    if (options.retryDelay !== undefined && options.retryDelay < 0) {
      errors.push('retryDelay cannot be negative');
    }
    
    if (options.timeout !== undefined && options.timeout < 0) {
      errors.push('timeout cannot be negative');
    }
    
    if (options.scheduledAt !== undefined) {
      const scheduledTime = options.scheduledAt.getTime();
      if (isNaN(scheduledTime)) {
        errors.push('scheduledAt must be a valid Date');
      }
    }
    
    if (options.tags !== undefined) {
      if (options.tags.length > LIMITS.MAX_TAGS_COUNT) {
        errors.push(`tags count exceeds maximum of ${LIMITS.MAX_TAGS_COUNT}`);
      }
      
      for (const tag of options.tags) {
        if (tag.length > LIMITS.MAX_TAG_LENGTH) {
          errors.push(`tag length exceeds maximum of ${LIMITS.MAX_TAG_LENGTH}`);
        }
      }
    }
    
    if (options.metadata !== undefined) {
      const metadataSize = JSON.stringify(options.metadata).length;
      if (metadataSize > LIMITS.MAX_METADATA_SIZE) {
        errors.push(`metadata size exceeds maximum of ${LIMITS.MAX_METADATA_SIZE} bytes`);
      }
    }
    
    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Validate queue options
   */
  static validateQueueOptions(options: QueueOptions): ValidationResult {
    const errors: string[] = [];
    
    if (options.concurrency !== undefined) {
      if (options.concurrency < 1) {
        errors.push('concurrency must be at least 1');
      }
      if (options.concurrency > LIMITS.MAX_CONCURRENCY) {
        errors.push(`concurrency exceeds maximum of ${LIMITS.MAX_CONCURRENCY}`);
      }
    }
    
    if (options.maxQueueSize !== undefined) {
      if (options.maxQueueSize < 1) {
        errors.push('maxQueueSize must be at least 1');
      }
      if (options.maxQueueSize > LIMITS.MAX_QUEUE_SIZE) {
        errors.push(`maxQueueSize exceeds maximum of ${LIMITS.MAX_QUEUE_SIZE}`);
      }
    }
    
    if (options.maxAttempts !== undefined && options.maxAttempts < 1) {
      errors.push('maxAttempts must be at least 1');
    }
    
    if (options.retryDelay !== undefined && options.retryDelay < 0) {
      errors.push('retryDelay cannot be negative');
    }
    
    if (options.defaultTimeout !== undefined && options.defaultTimeout < 0) {
      errors.push('defaultTimeout cannot be negative');
    }
    
    if (options.rateLimit !== undefined) {
      if (options.rateLimit.max < 1) {
        errors.push('rateLimit.max must be at least 1');
      }
      if (options.rateLimit.window < 1) {
        errors.push('rateLimit.window must be at least 1');
      }
    }
    
    if (options.circuitBreaker !== undefined) {
      if (options.circuitBreaker.failureThreshold < 1) {
        errors.push('circuitBreaker.failureThreshold must be at least 1');
      }
      if (options.circuitBreaker.resetTimeout < 1) {
        errors.push('circuitBreaker.resetTimeout must be at least 1');
      }
    }
    
    if (options.deduplication !== undefined && options.deduplication.enabled) {
      if (options.deduplication.ttl < 1) {
        errors.push('deduplication.ttl must be at least 1');
      }
    }
    
    if (options.batchOptions !== undefined) {
      if (options.batchOptions.size < 1) {
        errors.push('batchOptions.size must be at least 1');
      }
      if (options.batchOptions.timeout < 1) {
        errors.push('batchOptions.timeout must be at least 1');
      }
    }
    
    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Validate job state transition
   */
  static validateStateTransition<T = any>(
    job: Job<T>,
    targetState: string
  ): ValidationResult {
    const errors: string[] = [];
    const currentState = job.status;
    
    const allowedTransitions = ALLOWED_TRANSITIONS[currentState as keyof typeof ALLOWED_TRANSITIONS];
    
    if (!allowedTransitions) {
      errors.push(`Invalid current state: ${currentState}`);
    } else if (!allowedTransitions.includes(targetState as any)) {
      errors.push(
        `Invalid state transition from ${currentState} to ${targetState}. ` +
        `Allowed transitions: ${allowedTransitions.join(', ')}`
      );
    }
    
    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Validate error message
   */
  static validateErrorMessage(error: string): ValidationResult {
    const errors: string[] = [];
    
    if (!error || error.trim().length === 0) {
      errors.push('Error message cannot be empty');
    }
    
    if (error.length > LIMITS.MAX_ERROR_LENGTH) {
      errors.push(`Error message exceeds maximum length of ${LIMITS.MAX_ERROR_LENGTH}`);
    }
    
    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Sanitize error message (truncate if too long)
   */
  static sanitizeErrorMessage(error: string): string {
    if (!error) return 'Unknown error';
    
    const trimmed = error.trim();
    if (trimmed.length > LIMITS.MAX_ERROR_LENGTH) {
      return trimmed.substring(0, LIMITS.MAX_ERROR_LENGTH - 3) + '...';
    }
    
    return trimmed;
  }

  /**
   * Validate job data (generic validation)
   */
  static validateJobData<T = any>(data: T): ValidationResult {
    const errors: string[] = [];
    
    if (data === undefined || data === null) {
      errors.push('Job data cannot be null or undefined');
    }
    
    // Check if data is serializable
    try {
      JSON.stringify(data);
    } catch (error) {
      errors.push('Job data must be JSON serializable');
    }
    
    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Validate job ID
   */
  static validateJobId(jobId: string): ValidationResult {
    const errors: string[] = [];
    
    if (!jobId || jobId.trim().length === 0) {
      errors.push('Job ID cannot be empty');
    }
    
    // UUID format validation (loose)
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(jobId)) {
      errors.push('Job ID must be a valid UUID');
    }
    
    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Create validation error message
   */
  static createErrorMessage(result: ValidationResult, prefix?: string): string {
    if (result.valid) return '';
    
    const prefixStr = prefix ? `${prefix}: ` : '';
    return prefixStr + result.errors.join('; ');
  }

  /**
   * Assert validation (throws if invalid)
   */
  static assertValid(result: ValidationResult, errorPrefix?: string): void {
    if (!result.valid) {
      throw new Error(this.createErrorMessage(result, errorPrefix));
    }
  }
}

