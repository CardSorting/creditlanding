/**
 * Queue Configuration Builder
 * Fluent builder pattern for creating queue configurations
 * Provides type-safe, composable configuration with sensible defaults
 */

import { QueueOptions } from '../../types';

/**
 * Queue configuration builder
 * Fluent interface for building queue configurations
 */
export class QueueConfigurationBuilder {
  private config: Partial<QueueOptions> = {};

  /**
   * Set concurrency level
   */
  concurrency(value: number): this {
    this.config.concurrency = value;
    return this;
  }

  /**
   * Set maximum retry attempts
   */
  maxAttempts(value: number): this {
    this.config.maxAttempts = value;
    return this;
  }

  /**
   * Set retry delay (ms)
   */
  retryDelay(value: number): this {
    this.config.retryDelay = value;
    return this;
  }

  /**
   * Enable/disable exponential backoff
   */
  retryBackoff(enabled: boolean = true): this {
    this.config.retryBackoff = enabled;
    return this;
  }

  /**
   * Set default timeout (ms)
   */
  timeout(value: number): this {
    this.config.defaultTimeout = value;
    return this;
  }

  /**
   * Set rate limit
   */
  rateLimit(max: number, window: number): this {
    this.config.rateLimit = { max, window };
    return this;
  }

  /**
   * Enable/disable dead letter queue
   */
  deadLetterQueue(enabled: boolean = true): this {
    this.config.enableDeadLetterQueue = enabled;
    return this;
  }

  /**
   * Enable/disable metrics
   */
  metrics(enabled: boolean = true): this {
    this.config.enableMetrics = enabled;
    return this;
  }

  /**
   * Configure circuit breaker
   */
  circuitBreaker(failureThreshold: number, resetTimeout: number): this {
    this.config.circuitBreaker = {
      failureThreshold,
      resetTimeout,
    };
    return this;
  }

  /**
   * Configure deduplication
   */
  deduplication(enabled: boolean = true, ttl?: number): this {
    if (enabled) {
      this.config.deduplication = { enabled: true, ttl: ttl || 3600000 };
    } else {
      // When disabled, omit the property entirely
      delete this.config.deduplication;
    }
    return this;
  }

  /**
   * Set maximum queue size
   */
  maxQueueSize(value: number): this {
    this.config.maxQueueSize = value;
    return this;
  }

  /**
   * Build the final configuration
   */
  build(): QueueOptions {
    return this.config as QueueOptions;
  }

  /**
   * Reset builder to start fresh
   */
  reset(): this {
    this.config = {};
    return this;
  }

  /**
   * Create a compute-intensive job configuration
   */
  static compute(): QueueOptions {
    return new QueueConfigurationBuilder()
      .concurrency(3)
      .maxAttempts(3)
      .retryDelay(10000)
      .retryBackoff(true)
      .timeout(600000) // 10 minutes
      .rateLimit(10, 60000)
      .deadLetterQueue(true)
      .metrics(true)
      .circuitBreaker(5, 60000)
      .deduplication(true, 3600000)
      .maxQueueSize(1000)
      .build();
  }

  /**
   * Create a notification job configuration
   */
  static notification(): QueueOptions {
    return new QueueConfigurationBuilder()
      .concurrency(20)
      .maxAttempts(5)
      .retryDelay(2000)
      .retryBackoff(true)
      .timeout(30000) // 30 seconds
      .rateLimit(200, 60000)
      .deadLetterQueue(true)
      .metrics(true)
      .circuitBreaker(10, 30000)
      .deduplication(true, 1800000)
      .maxQueueSize(5000)
      .build();
  }

  /**
   * Create a batch processing configuration
   */
  static batch(): QueueOptions {
    return new QueueConfigurationBuilder()
      .concurrency(5)
      .maxAttempts(2)
      .retryDelay(5000)
      .retryBackoff(true)
      .timeout(300000) // 5 minutes
      .rateLimit(50, 60000)
      .deadLetterQueue(true)
      .metrics(true)
      .circuitBreaker(3, 60000)
      .deduplication(false)
      .maxQueueSize(500)
      .build();
  }

  /**
   * Create an event-driven job configuration
   */
  static event(): QueueOptions {
    return new QueueConfigurationBuilder()
      .concurrency(10)
      .maxAttempts(3)
      .retryDelay(1000)
      .retryBackoff(true)
      .timeout(30000)
      .rateLimit(500, 60000)
      .deadLetterQueue(true)
      .metrics(true)
      .circuitBreaker(20, 60000)
      .deduplication(true, 1800000)
      .maxQueueSize(5000)
      .build();
  }

  /**
   * Create a maintenance job configuration
   */
  static maintenance(): QueueOptions {
    return new QueueConfigurationBuilder()
      .concurrency(2)
      .maxAttempts(1)
      .retryDelay(0)
      .retryBackoff(false)
      .timeout(600000) // 10 minutes
      .rateLimit(10, 60000)
      .deadLetterQueue(false)
      .metrics(true)
      .circuitBreaker(5, 300000)
      .deduplication(false)
      .maxQueueSize(100)
      .build();
  }

  /**
   * Create a file operation configuration
   */
  static file(): QueueOptions {
    return new QueueConfigurationBuilder()
      .concurrency(10)
      .maxAttempts(3)
      .retryDelay(5000)
      .retryBackoff(true)
      .timeout(120000) // 2 minutes
      .rateLimit(100, 60000)
      .deadLetterQueue(true)
      .metrics(true)
      .circuitBreaker(10, 60000)
      .deduplication(true, 3600000)
      .maxQueueSize(2000)
      .build();
  }

  /**
   * Create a document generation configuration
   */
  static document(): QueueOptions {
    return new QueueConfigurationBuilder()
      .concurrency(5)
      .maxAttempts(2)
      .retryDelay(3000)
      .retryBackoff(true)
      .timeout(60000) // 1 minute
      .rateLimit(50, 60000)
      .deadLetterQueue(true)
      .metrics(true)
      .circuitBreaker(5, 30000)
      .deduplication(true, 1800000)
      .maxQueueSize(1000)
      .build();
  }

  /**
   * Create a cache operation configuration
   */
  static cache(): QueueOptions {
    return new QueueConfigurationBuilder()
      .concurrency(15)
      .maxAttempts(2)
      .retryDelay(1000)
      .retryBackoff(false)
      .timeout(30000)
      .rateLimit(300, 60000)
      .deadLetterQueue(false)
      .metrics(true)
      .circuitBreaker(10, 30000)
      .deduplication(true, 600000)
      .maxQueueSize(3000)
      .build();
  }
}

