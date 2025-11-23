/**
 * Avatar Generation Helpers
 * Centralized helper functions to reduce boilerplate and improve clarity
 * Single source of truth for common operations
 * 
 * Principles:
 * - DRY: Common patterns extracted to helpers
 * - Clarity: Clear, descriptive function names
 * - Reusability: Functions can be used across the service
 */

import logger from '../../../shared/utils/logger';
import { avatarGenerationMetrics } from './avatarGenerationMetrics';
import { getAvatarGenerationConfig } from './avatarGenerationConfig';
import type { GeneratedAvatar } from './dropTraitGenerationService';

/**
 * Delay helper with config-based defaults
 */
export async function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Get configurable delay for avatars
 */
export function getAvatarDelay(): number {
  const config = getAvatarGenerationConfig();
  return config.avatarDelayMs;
}

/**
 * Get configurable delay for traits
 */
export function getTraitDelay(): number {
  const config = getAvatarGenerationConfig();
  return config.traitDelayMs;
}

/**
 * Track generation timing
 */
export interface GenerationTiming {
  startTime: number;
  endTime?: number;
  duration?: number;
}

/**
 * Start timing a generation operation
 */
export function startGenerationTiming(): GenerationTiming {
  return avatarGenerationMetrics.recordAvatarGenerationStart();
}

/**
 * Complete timing and record metrics
 */
export function completeGenerationTiming(
  timing: GenerationTiming,
  success: boolean
): void {
  avatarGenerationMetrics.recordAvatarGenerationComplete(timing, success);
}

/**
 * Safe error message extraction
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === 'string') {
    return error;
  }
  return 'Unknown error';
}

/**
 * Safe error stack extraction
 */
export function getErrorStack(error: unknown): string | undefined {
  if (error instanceof Error) {
    return error.stack;
  }
  return undefined;
}

/**
 * Create standardized error context for logging
 */
export interface ErrorContext {
  listingId?: string;
  tokenNumber?: number;
  category?: string;
  operation?: string;
  [key: string]: any;
}

/**
 * Log error with standardized context
 */
export function logError(
  message: string,
  error: unknown,
  context: ErrorContext = {}
): void {
  logger.error(message, {
    ...context,
    error: getErrorMessage(error),
    stack: getErrorStack(error),
  });
}

/**
 * Log warning with standardized context
 */
export function logWarning(
  message: string,
  context: ErrorContext = {}
): void {
  logger.warn(message, context);
}

/**
 * Log info with standardized context
 */
export function logInfo(
  message: string,
  context: ErrorContext = {}
): void {
  logger.info(message, context);
}

/**
 * Log debug with standardized context
 */
export function logDebug(
  message: string,
  context: ErrorContext = {}
): void {
  logger.debug(message, context);
}

/**
 * Validate avatar before storage
 */
export function validateAvatar(avatar: GeneratedAvatar): boolean {
  if (!avatar.tokenNumber || avatar.tokenNumber < 1) {
    return false;
  }
  if (!avatar.avatarImageUrl || avatar.avatarImageUrl.trim() === '') {
    return false;
  }
  if (!Array.isArray(avatar.traits)) {
    return false;
  }
  return true;
}

/**
 * Calculate progress percentage
 */
export function calculateProgress(
  current: number,
  total: number,
  startPercent: number = 0,
  endPercent: number = 100
): number {
  if (total === 0) {
    return startPercent;
  }
  
  const progress = (current / total) * (endPercent - startPercent);
  return Math.min(Math.max(startPercent + progress, startPercent), endPercent);
}

/**
 * Format duration for logging
 */
export function formatDuration(ms: number): string {
  if (ms < 1000) {
    return `${ms}ms`;
  }
  if (ms < 60000) {
    return `${(ms / 1000).toFixed(2)}s`;
  }
  return `${(ms / 60000).toFixed(2)}m`;
}

/**
 * Create progress message
 */
export function createProgressMessage(
  current: number,
  total: number,
  operation: string
): string {
  const percentage = total > 0 ? ((current / total) * 100).toFixed(1) : '0';
  return `${operation}: ${current}/${total} (${percentage}%)`;
}

/**
 * Retry helper with cleaner API
 */
export async function retryOperation<T>(
  operation: () => Promise<T>,
  options: {
    maxRetries?: number;
    onRetry?: (attempt: number, error: Error) => void;
    retryable?: (error: unknown) => boolean;
  } = {}
): Promise<T> {
  const { maxRetries = 3, onRetry, retryable } = options;
  let lastError: Error | unknown;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      
      if (attempt === maxRetries) {
        break;
      }

      // Check if error is retryable
      if (retryable && !retryable(error)) {
        throw error;
      }

      // Call onRetry callback if provided
      if (onRetry && error instanceof Error) {
        onRetry(attempt, error);
      }

      // Wait before retry (exponential backoff)
      const delay = Math.min(1000 * Math.pow(2, attempt - 1), 30000);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}

/**
 * Safe async operation wrapper
 */
export async function safeAsync<T>(
  operation: () => Promise<T>,
  defaultValue: T,
  context?: ErrorContext
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    logError('Operation failed, using default value', error, context);
    return defaultValue;
  }
}

/**
 * Batch processing helper
 */
export async function processBatch<T, R>(
  items: T[],
  processor: (item: T, index: number) => Promise<R>,
  batchSize: number = 10,
  onBatchComplete?: (batch: R[], batchIndex: number) => Promise<void>
): Promise<R[]> {
  const results: R[] = [];
  
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const batchResults = await Promise.all(
      batch.map((item, index) => processor(item, i + index))
    );
    
    results.push(...batchResults);
    
    if (onBatchComplete) {
      await onBatchComplete(batchResults, Math.floor(i / batchSize));
    }
  }
  
  return results;
}

