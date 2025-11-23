/**
 * Job Configurations
 * Centralized configuration for all job processors
 * Single source of truth for queue options and middleware
 * 
 * Now uses QueueConfigurationBuilder for type-safe configuration
 */

import { QueueOptions } from '../../types';
import { JobMiddleware } from '../../types';
import { loggingMiddleware, timingMiddleware, retryTrackingMiddleware } from '../../middleware/JobMiddleware';
import { QueueConfigurationBuilder } from './QueueConfigurationBuilder';

/**
 * Standard queue configurations
 * Uses QueueConfigurationBuilder for type-safe, maintainable configurations
 */
export const JobConfigurations = {
  /**
   * High-priority, low-concurrency jobs (image generation, etc.)
   */
  compute: (): QueueOptions => QueueConfigurationBuilder.compute(),

  /**
   * High-throughput, low-latency jobs (notifications, webhooks)
   */
  notification: (): QueueOptions => QueueConfigurationBuilder.notification(),

  /**
   * Batch processing jobs (credit operations, analytics)
   */
  batch: (): QueueOptions => QueueConfigurationBuilder.batch(),

  /**
   * Event-driven jobs (event handlers)
   */
  event: (): QueueOptions => QueueConfigurationBuilder.event(),

  /**
   * Maintenance and cleanup jobs
   */
  maintenance: (): QueueOptions => QueueConfigurationBuilder.maintenance(),

  /**
   * File operations (uploads, downloads)
   */
  file: (): QueueOptions => QueueConfigurationBuilder.file(),

  /**
   * Document generation jobs
   */
  document: (): QueueOptions => QueueConfigurationBuilder.document(),

  /**
   * Cache operations
   */
  cache: (): QueueOptions => QueueConfigurationBuilder.cache(),
} as const;

/**
 * Standard middleware sets
 */
export const StandardMiddleware = {
  /**
   * Default middleware for all jobs
   */
  default: (): JobMiddleware<any>[] => [
    loggingMiddleware(),
    timingMiddleware(),
    retryTrackingMiddleware(),
  ],

  /**
   * Minimal middleware (for high-throughput jobs)
   */
  minimal: (): JobMiddleware<any>[] => [
    loggingMiddleware(),
  ],

  /**
   * Full middleware (for critical jobs)
   */
  full: (): JobMiddleware<any>[] => [
    loggingMiddleware(),
    timingMiddleware(),
    retryTrackingMiddleware(),
  ],
} as const;

