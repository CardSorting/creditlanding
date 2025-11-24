/**
 * Drops Service Configuration
 * 
 * Centralized configuration for drops service.
 * Single source of truth for all drops-related settings.
 * 
 * Industry Best Practices:
 * - Centralized configuration
 * - Environment-aware settings
 * - Type-safe configuration
 * - Easy to test and override
 */

// ============================================
// Retry Configuration
// ============================================

export interface RetryConfig {
  maxAttempts: number;
  baseBackoffMs: number;
  maxBackoffMs: number;
  jitterFactor: number;
  retryableStatusCodes: number[];
}

export const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxAttempts: 3,
  baseBackoffMs: 1000,
  maxBackoffMs: 10000,
  jitterFactor: 0.3,
  retryableStatusCodes: [408, 429, 500, 502, 503, 504],
};

// ============================================
// Timeout Configuration
// ============================================

export interface TimeoutConfig {
  defaultTimeoutMs: number;
  fetchTimeoutMs: number;
  sagaTimeoutMs: number;
}

export const DEFAULT_TIMEOUT_CONFIG: TimeoutConfig = {
  defaultTimeoutMs: 30000,
  fetchTimeoutMs: 30000,
  sagaTimeoutMs: 60000,
};

// ============================================
// Cache Configuration
// ============================================

export interface CacheConfig {
  enabled: boolean;
  defaultTtlMs: number;
  maxSize: number;
}

export const DEFAULT_CACHE_CONFIG: CacheConfig = {
  enabled: true,
  defaultTtlMs: 300000, // 5 minutes
  maxSize: 1000,
};

// ============================================
// Operation-Specific Configuration
// ============================================

export interface OperationConfig {
  retry?: Partial<RetryConfig>;
  timeout?: number;
  cache?: {
    enabled: boolean;
    ttlMs?: number;
  };
}

export type DropsOperationConfig = Record<string, OperationConfig>;

export const OPERATION_CONFIGS: DropsOperationConfig = {
  load_drops: {
    retry: { maxAttempts: 3, baseBackoffMs: 1000 },
    timeout: 30000,
    cache: { enabled: true, ttlMs: 60000 },
  },
  load_upcoming_drops: {
    retry: { maxAttempts: 3, baseBackoffMs: 1000 },
    timeout: 30000,
    cache: { enabled: true, ttlMs: 60000 },
  },
  load_live_drops: {
    retry: { maxAttempts: 3, baseBackoffMs: 1000 },
    timeout: 30000,
    cache: { enabled: true, ttlMs: 30000 }, // Shorter cache for live drops
  },
  load_collection: {
    retry: { maxAttempts: 3, baseBackoffMs: 1000 },
    timeout: 30000,
    cache: { enabled: true, ttlMs: 120000 },
  },
  create_drop: {
    retry: { maxAttempts: 1, baseBackoffMs: 0 }, // No retry for mutations
    timeout: 60000,
    cache: { enabled: false },
  },
  purchase_drop: {
    retry: { maxAttempts: 1, baseBackoffMs: 0 }, // No retry for mutations
    timeout: 60000,
    cache: { enabled: false },
  },
  purchase_secondary_listing: {
    retry: { maxAttempts: 1, baseBackoffMs: 0 },
    timeout: 60000,
    cache: { enabled: false },
  },
  transfer_token: {
    retry: { maxAttempts: 1, baseBackoffMs: 0 },
    timeout: 60000,
    cache: { enabled: false },
  },
};

// ============================================
// Drops Service Configuration
// ============================================

export interface DropsServiceConfig {
  retry: RetryConfig;
  timeout: TimeoutConfig;
  cache: CacheConfig;
  operations: DropsOperationConfig;
  enableLogging: boolean;
  enableMetrics: boolean;
}

export const DEFAULT_DROPS_CONFIG: DropsServiceConfig = {
  retry: DEFAULT_RETRY_CONFIG,
  timeout: DEFAULT_TIMEOUT_CONFIG,
  cache: DEFAULT_CACHE_CONFIG,
  operations: OPERATION_CONFIGS,
  enableLogging: process.env.NODE_ENV === 'development',
  enableMetrics: true,
};

// ============================================
// Configuration Manager
// ============================================

class DropsConfigManager {
  private config: DropsServiceConfig;

  constructor(config?: Partial<DropsServiceConfig>) {
    this.config = {
      ...DEFAULT_DROPS_CONFIG,
      ...config,
      retry: { ...DEFAULT_DROPS_CONFIG.retry, ...config?.retry },
      timeout: { ...DEFAULT_DROPS_CONFIG.timeout, ...config?.timeout },
      cache: { ...DEFAULT_DROPS_CONFIG.cache, ...config?.cache },
      operations: { ...DEFAULT_DROPS_CONFIG.operations, ...config?.operations },
    };
  }

  getConfig(): Readonly<DropsServiceConfig> {
    return { ...this.config };
  }

  getRetryConfig(operation?: string): RetryConfig {
    const defaultRetry = this.config.retry;
    if (!operation) {
      return defaultRetry;
    }

    const operationConfig = this.config.operations[operation];
    if (!operationConfig?.retry) {
      return defaultRetry;
    }

    return {
      ...defaultRetry,
      ...operationConfig.retry,
    };
  }

  getTimeout(operation?: string): number {
    if (!operation) {
      return this.config.timeout.defaultTimeoutMs;
    }

    const operationConfig = this.config.operations[operation];
    return operationConfig?.timeout ?? this.config.timeout.defaultTimeoutMs;
  }

  getCacheConfig(operation?: string): { enabled: boolean; ttlMs: number } {
    const defaultCache = this.config.cache;
    if (!operation) {
      return { enabled: defaultCache.enabled, ttlMs: defaultCache.defaultTtlMs };
    }

    const operationConfig = this.config.operations[operation];
    if (!operationConfig?.cache) {
      return { enabled: defaultCache.enabled, ttlMs: defaultCache.defaultTtlMs };
    }

    return {
      enabled: operationConfig.cache.enabled && defaultCache.enabled,
      ttlMs: operationConfig.cache.ttlMs ?? defaultCache.defaultTtlMs,
    };
  }

  updateConfig(updates: Partial<DropsServiceConfig>): void {
    this.config = {
      ...this.config,
      ...updates,
      retry: { ...this.config.retry, ...updates.retry },
      timeout: { ...this.config.timeout, ...updates.timeout },
      cache: { ...this.config.cache, ...updates.cache },
      operations: { ...this.config.operations, ...updates.operations },
    };
  }

  isLoggingEnabled(): boolean {
    return this.config.enableLogging;
  }

  isMetricsEnabled(): boolean {
    return this.config.enableMetrics;
  }
}

// ============================================
// Singleton Configuration Instance
// ============================================

let configManager: DropsConfigManager | null = null;

export function getDropsConfig(): DropsConfigManager {
  if (!configManager) {
    configManager = new DropsConfigManager();
  }
  return configManager;
}

export function initializeDropsConfig(config?: Partial<DropsServiceConfig>): void {
  configManager = new DropsConfigManager(config);
}

export function resetDropsConfig(): void {
  configManager = null;
}

