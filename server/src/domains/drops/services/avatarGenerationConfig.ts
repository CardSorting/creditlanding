/**
 * Avatar Generation Configuration
 * Industry-standard configuration management with environment-based defaults
 * Follows 12-factor app principles
 */

export interface AvatarGenerationConfig {
  // Retry Configuration
  maxRetries: number;
  baseRetryDelay: number;
  maxRetryDelay: number;
  retryBackoffMultiplier: number;
  useJitter: boolean;
  jitterType: 'full' | 'equal' | 'decorrelated';

  // Rate Limiting
  avatarDelayMs: number;
  traitDelayMs: number;
  apiRateLimitPerMinute: number;

  // Batch Configuration
  storageBatchSize: number;
  progressUpdateInterval: number;

  // Circuit Breaker
  circuitBreakerEnabled: boolean;
  circuitBreakerFailureThreshold: number;
  circuitBreakerResetTimeout: number;
  circuitBreakerHalfOpenMaxAttempts: number;

  // Timeouts
  traitApplicationTimeout: number;
  avatarGenerationTimeout: number;

  // Memory Management
  maxInMemoryAvatars: number;
  enableMemoryCleanup: boolean;

  // Error Handling
  enablePartialSuccess: boolean;
  maxConsecutiveFailures: number;
}

/**
 * Get configuration from environment variables with sensible defaults
 */
export function getAvatarGenerationConfig(): AvatarGenerationConfig {
  const nodeEnv = process.env.NODE_ENV || 'development';
  const isProduction = nodeEnv === 'production';

  return {
    // Retry Configuration
    maxRetries: parseInt(process.env.AVATAR_GEN_MAX_RETRIES || '3', 10),
    baseRetryDelay: parseInt(process.env.AVATAR_GEN_BASE_RETRY_DELAY || '1000', 10),
    maxRetryDelay: parseInt(process.env.AVATAR_GEN_MAX_RETRY_DELAY || '30000', 10),
    retryBackoffMultiplier: parseFloat(process.env.AVATAR_GEN_RETRY_BACKOFF || '2.0'),
    useJitter: process.env.AVATAR_GEN_USE_JITTER !== 'false',
    jitterType: (process.env.AVATAR_GEN_JITTER_TYPE || 'full') as 'full' | 'equal' | 'decorrelated',

    // Rate Limiting
    avatarDelayMs: parseInt(process.env.AVATAR_GEN_AVATAR_DELAY_MS || '100', 10),
    traitDelayMs: parseInt(process.env.AVATAR_GEN_TRAIT_DELAY_MS || '50', 10),
    apiRateLimitPerMinute: parseInt(process.env.AVATAR_GEN_API_RATE_LIMIT || '60', 10),

    // Batch Configuration
    storageBatchSize: parseInt(process.env.AVATAR_GEN_STORAGE_BATCH_SIZE || '10', 10),
    progressUpdateInterval: parseInt(process.env.AVATAR_GEN_PROGRESS_INTERVAL || '10', 10),

    // Circuit Breaker
    circuitBreakerEnabled: process.env.AVATAR_GEN_CIRCUIT_BREAKER !== 'false',
    circuitBreakerFailureThreshold: parseInt(process.env.AVATAR_GEN_CB_FAILURE_THRESHOLD || '5', 10),
    circuitBreakerResetTimeout: parseInt(process.env.AVATAR_GEN_CB_RESET_TIMEOUT || '60000', 10),
    circuitBreakerHalfOpenMaxAttempts: parseInt(process.env.AVATAR_GEN_CB_HALF_OPEN_ATTEMPTS || '3', 10),

    // Timeouts
    traitApplicationTimeout: parseInt(process.env.AVATAR_GEN_TRAIT_TIMEOUT || '30000', 10),
    avatarGenerationTimeout: parseInt(process.env.AVATAR_GEN_AVATAR_TIMEOUT || '300000', 10),

    // Memory Management
    maxInMemoryAvatars: parseInt(process.env.AVATAR_GEN_MAX_MEMORY_AVATARS || '100', 10),
    enableMemoryCleanup: process.env.AVATAR_GEN_ENABLE_MEMORY_CLEANUP !== 'false',

    // Error Handling
    enablePartialSuccess: process.env.AVATAR_GEN_PARTIAL_SUCCESS !== 'false',
    maxConsecutiveFailures: parseInt(process.env.AVATAR_GEN_MAX_CONSECUTIVE_FAILURES || '10', 10),
  };
}

/**
 * Default configuration (fallback)
 */
export const DEFAULT_AVATAR_GEN_CONFIG: AvatarGenerationConfig = {
  maxRetries: 3,
  baseRetryDelay: 1000,
  maxRetryDelay: 30000,
  retryBackoffMultiplier: 2.0,
  useJitter: true,
  jitterType: 'full',
  avatarDelayMs: 100,
  traitDelayMs: 50,
  apiRateLimitPerMinute: 60,
  storageBatchSize: 10,
  progressUpdateInterval: 10,
  circuitBreakerEnabled: true,
  circuitBreakerFailureThreshold: 5,
  circuitBreakerResetTimeout: 60000,
  circuitBreakerHalfOpenMaxAttempts: 3,
  traitApplicationTimeout: 30000,
  avatarGenerationTimeout: 300000,
  maxInMemoryAvatars: 100,
  enableMemoryCleanup: true,
  enablePartialSuccess: true,
  maxConsecutiveFailures: 10,
};

