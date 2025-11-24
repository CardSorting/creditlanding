/**
 * Service Configuration
 * Unified configuration types for all queue services
 * Single source of truth for service configuration
 * 
 * Architecture: Centralized configuration with type safety
 * Benefits: DRY principle, consistent configuration, better type safety
 */

import { QueueOptions } from '../types';

/**
 * Base service configuration
 * Common configuration for all services
 */
export interface BaseServiceConfig {
  /** Enable metrics tracking */
  readonly enableMetrics: boolean;
  /** Enable debug logging */
  readonly enableDebug?: boolean;
  /** Service name for logging */
  readonly serviceName?: string;
}

/**
 * Lifecycle service configuration
 */
export interface LifecycleServiceConfig extends BaseServiceConfig {
  /** Enable dead letter queue */
  readonly enableDeadLetterQueue: boolean;
}

/**
 * Processing service configuration
 */
export interface ProcessingServiceConfig extends BaseServiceConfig {
  /** Maximum concurrent jobs */
  readonly concurrency: number;
  /** Default job timeout */
  readonly defaultTimeout: number;
  /** Enable retry backoff */
  readonly retryBackoff: boolean;
  /** Base retry delay */
  readonly retryDelay: number;
}

/**
 * Management service configuration
 */
export interface ManagementServiceConfig extends BaseServiceConfig {
  /** Maximum queue size */
  readonly maxQueueSize?: number;
  /** Deduplication settings */
  readonly deduplication?: {
    readonly enabled: boolean;
    readonly ttl: number;
    readonly keyGenerator?: (job: any) => string;
  };
  /** Batch processing settings */
  readonly batchOptions?: {
    readonly size: number;
    readonly timeout: number;
  };
}

/**
 * Complete service configuration bundle
 */
export interface ServiceConfigBundle {
  readonly lifecycle: LifecycleServiceConfig;
  readonly processing: ProcessingServiceConfig;
  readonly management: ManagementServiceConfig;
}

/**
 * Configuration factory
 * Creates service configurations from queue options
 */
export class ServiceConfigFactory {
  /**
   * Create service configuration bundle from queue options
   */
  static createFromQueueOptions(options: QueueOptions): ServiceConfigBundle {
    const enableMetrics = options.enableMetrics ?? true;
    const enableDebug = options.enableDebug ?? false;

    return {
      lifecycle: {
        enableMetrics,
        enableDebug,
        serviceName: 'JobLifecycleService',
        enableDeadLetterQueue: options.enableDeadLetterQueue ?? true,
      },
      processing: {
        enableMetrics,
        enableDebug,
        serviceName: 'QueueProcessingService',
        concurrency: options.concurrency ?? 3,
        defaultTimeout: options.defaultTimeout ?? 300000,
        retryBackoff: options.retryBackoff ?? true,
        retryDelay: options.retryDelay ?? 5000,
      },
      management: {
        enableMetrics,
        enableDebug,
        serviceName: 'JobManagementService',
        maxQueueSize: options.maxQueueSize,
        deduplication: options.deduplication,
        batchOptions: options.batchOptions,
      },
    };
  }

  /**
   * Create base service config
   */
  static createBaseConfig(
    enableMetrics: boolean = true,
    serviceName?: string,
    enableDebug: boolean = false
  ): BaseServiceConfig {
    return {
      enableMetrics,
      enableDebug,
      serviceName,
    };
  }
}

