/**
 * Job Validation System
 * Centralized validation for job data with type safety and runtime checks
 */

import { Job } from '../../types';
import { JobValidationError } from '../BaseJobProcessor';
import logger from '../../../../utils/logger';

/**
 * Validation rule function
 */
export type ValidationRule<T = any> = (data: T, job: Job<T>) => ValidationResult;

/**
 * Validation result
 */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Validator configuration
 */
export interface ValidatorConfig<T = any> {
  /** Required fields */
  required?: (keyof T)[];
  /** Custom validation rules */
  rules?: ValidationRule<T>[];
  /** Whether to throw on validation failure */
  throwOnError?: boolean;
}

/**
 * Centralized Job Validator
 * Provides type-safe validation for job data
 */
export class JobValidator {
  /**
   * Validate job data against configuration
   */
  static validate<T = any>(job: Job<T>, config: ValidatorConfig<T>): ValidationResult {
    const errors: string[] = [];

    // Check required fields
    if (config.required) {
      for (const field of config.required) {
        if (!(field in job.data) || job.data[field] === undefined || job.data[field] === null) {
          errors.push(`Required field "${String(field)}" is missing or null`);
        }
      }
    }

    // Run custom validation rules
    if (config.rules) {
      for (const rule of config.rules) {
        const result = rule(job.data, job);
        if (!result.valid) {
          errors.push(...result.errors);
        }
      }
    }

    const valid = errors.length === 0;

    if (!valid && config.throwOnError !== false) {
      const errorMessage = `Job validation failed: ${errors.join('; ')}`;
      logger.warn('Job validation failed', {
        jobId: job.id,
        errors,
        data: job.data,
      });
      throw new JobValidationError(errorMessage, job.id);
    }

    return { valid, errors };
  }

  /**
   * Create a validation rule for field type checking
   */
  static fieldType<T, K extends keyof T>(
    field: K,
    type: 'string' | 'number' | 'boolean' | 'object' | 'array'
  ): ValidationRule<T> {
    return (data: T) => {
      const value = data[field];
      const errors: string[] = [];

      if (value === undefined || value === null) {
        return { valid: true, errors: [] }; // Handled by required check
      }

      switch (type) {
        case 'string':
          if (typeof value !== 'string') {
            errors.push(`Field "${String(field)}" must be a string`);
          }
          break;
        case 'number':
          if (typeof value !== 'number' || isNaN(value)) {
            errors.push(`Field "${String(field)}" must be a number`);
          }
          break;
        case 'boolean':
          if (typeof value !== 'boolean') {
            errors.push(`Field "${String(field)}" must be a boolean`);
          }
          break;
        case 'object':
          if (typeof value !== 'object' || Array.isArray(value)) {
            errors.push(`Field "${String(field)}" must be an object`);
          }
          break;
        case 'array':
          if (!Array.isArray(value)) {
            errors.push(`Field "${String(field)}" must be an array`);
          }
          break;
      }

      return { valid: errors.length === 0, errors };
    };
  }

  /**
   * Create a validation rule for string length
   */
  static stringLength<T, K extends keyof T>(
    field: K,
    min?: number,
    max?: number
  ): ValidationRule<T> {
    return (data: T) => {
      const value = data[field];
      const errors: string[] = [];

      if (typeof value !== 'string') {
        return { valid: true, errors: [] }; // Type check handled separately
      }

      if (min !== undefined && value.length < min) {
        errors.push(`Field "${String(field)}" must be at least ${min} characters`);
      }

      if (max !== undefined && value.length > max) {
        errors.push(`Field "${String(field)}" must be at most ${max} characters`);
      }

      return { valid: errors.length === 0, errors };
    };
  }

  /**
   * Create a validation rule for numeric range
   */
  static numericRange<T, K extends keyof T>(
    field: K,
    min?: number,
    max?: number
  ): ValidationRule<T> {
    return (data: T) => {
      const value = data[field];
      const errors: string[] = [];

      if (typeof value !== 'number') {
        return { valid: true, errors: [] }; // Type check handled separately
      }

      if (min !== undefined && value < min) {
        errors.push(`Field "${String(field)}" must be at least ${min}`);
      }

      if (max !== undefined && value > max) {
        errors.push(`Field "${String(field)}" must be at most ${max}`);
      }

      return { valid: errors.length === 0, errors };
    };
  }

  /**
   * Create a validation rule for custom predicate
   */
  static custom<T>(
    predicate: (data: T, job: Job<T>) => boolean,
    errorMessage: string
  ): ValidationRule<T> {
    return (data: T, job: Job<T>) => {
      const valid = predicate(data, job);
      return {
        valid,
        errors: valid ? [] : [errorMessage],
      };
    };
  }
}

