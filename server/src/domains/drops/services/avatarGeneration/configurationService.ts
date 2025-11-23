/**
 * Configuration Service
 * Centralized service for accessing avatar generation configuration
 * Provides a single source of truth for configuration access patterns
 * 
 * Principles:
 * - Single Source of Truth: All config access through this service
 * - Lazy Loading: Config loaded when needed
 * - Caching: Config cached after first load
 * - Type Safety: Strongly typed config access
 */

import { getAvatarGenerationConfig, type AvatarGenerationConfig } from '../avatarGenerationConfig';
import { DEFAULT_STORAGE_BATCH_SIZE, DEFAULT_BATCH_SIZE } from './constants';

/**
 * Configuration Service
 * Provides centralized access to avatar generation configuration
 */
export class ConfigurationService {
  private static cachedConfig: AvatarGenerationConfig | null = null;

  /**
   * Get configuration (cached)
   */
  static getConfig(): AvatarGenerationConfig {
    if (!this.cachedConfig) {
      this.cachedConfig = getAvatarGenerationConfig();
    }
    return this.cachedConfig;
  }

  /**
   * Refresh configuration cache
   * Useful when config changes at runtime
   */
  static refreshConfig(): AvatarGenerationConfig {
    this.cachedConfig = getAvatarGenerationConfig();
    return this.cachedConfig;
  }

  /**
   * Get retry configuration
   */
  static getRetryConfig() {
    const config = this.getConfig();
    return {
      maxRetries: config.maxRetries,
      baseDelay: config.baseRetryDelay,
      maxDelay: config.maxRetryDelay,
      backoffMultiplier: config.retryBackoffMultiplier,
      useJitter: config.useJitter,
      jitterType: config.jitterType,
    };
  }

  /**
   * Get rate limiting configuration
   */
  static getRateLimitConfig() {
    const config = this.getConfig();
    return {
      avatarDelayMs: config.avatarDelayMs,
      traitDelayMs: config.traitDelayMs,
      apiRateLimitPerMinute: config.apiRateLimitPerMinute,
    };
  }

  /**
   * Get batch configuration
   */
  static getBatchConfig() {
    const config = this.getConfig();
    return {
      storageBatchSize: config.storageBatchSize || DEFAULT_STORAGE_BATCH_SIZE,
      defaultBatchSize: DEFAULT_BATCH_SIZE,
      progressUpdateInterval: config.progressUpdateInterval,
    };
  }

  /**
   * Get circuit breaker configuration
   */
  static getCircuitBreakerConfig() {
    const config = this.getConfig();
    return {
      enabled: config.circuitBreakerEnabled,
      failureThreshold: config.circuitBreakerFailureThreshold,
      resetTimeout: config.circuitBreakerResetTimeout,
      halfOpenMaxAttempts: config.circuitBreakerHalfOpenMaxAttempts,
    };
  }

  /**
   * Get timeout configuration
   */
  static getTimeoutConfig() {
    const config = this.getConfig();
    return {
      traitApplicationTimeout: config.traitApplicationTimeout,
      avatarGenerationTimeout: config.avatarGenerationTimeout,
    };
  }

  /**
   * Get memory management configuration
   */
  static getMemoryConfig() {
    const config = this.getConfig();
    return {
      maxInMemoryAvatars: config.maxInMemoryAvatars,
      enableMemoryCleanup: config.enableMemoryCleanup,
    };
  }

  /**
   * Get error handling configuration
   */
  static getErrorHandlingConfig() {
    const config = this.getConfig();
    return {
      enablePartialSuccess: config.enablePartialSuccess,
      maxConsecutiveFailures: config.maxConsecutiveFailures,
    };
  }
}

