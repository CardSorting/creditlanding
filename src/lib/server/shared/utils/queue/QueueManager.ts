/**
 * Queue Manager
 * Centralized manager for all queues in the application
 * Provides singleton access to queue instances with enhanced monitoring
 * 
 * Architecture:
 * - Single source of truth for queue configuration
 * - Centralized event handling
 * - Unified metrics and health monitoring
 */

import { InMemoryQueue } from './InMemoryQueue';
import { QueueOptions } from './types';
import logger from '../logger';
import {
  mergeQueueOptions,
  TIMING,
  QUEUE_EVENTS,
} from './config/QueueConfig';
import { calculateJobDuration } from './utils/JobFactory';

export class QueueManager {
  private static queues: Map<string, InMemoryQueue> = new Map();
  private static cleanupInterval: NodeJS.Timeout | null = null;
  private static metricsInterval: NodeJS.Timeout | null = null;

  /**
   * Get or create a queue by name with enhanced configuration
   */
  static getQueue<T = any>(name: string, options?: QueueOptions): InMemoryQueue<T> {
    if (!this.queues.has(name)) {
      // Use centralized configuration merging
      const queueOptions = mergeQueueOptions(options);

      const queue = new InMemoryQueue<T>(queueOptions);

      this.queues.set(name, queue);
      logger.info('Queue created', {
        name,
        concurrency: queueOptions.concurrency,
        maxAttempts: queueOptions.maxAttempts,
        rateLimit: queueOptions.rateLimit,
      });

      // Set up comprehensive event listeners
      this.setupQueueListeners(queue, name);
    }

    return this.queues.get(name)! as InMemoryQueue<T>;
  }

  /**
   * Setup event listeners for queue monitoring
   * Centralized event handling with consistent structure
   */
  private static setupQueueListeners(queue: InMemoryQueue, name: string): void {
    queue.on(QUEUE_EVENTS.JOB_ADDED, (job) => {
      logger.debug('Job added to queue', {
        queueName: name,
        jobId: job.id,
        type: job.type,
        priority: job.priority,
      });
    });

    queue.on(QUEUE_EVENTS.JOB_PROCESSING, (job) => {
      logger.debug('Job processing in queue', {
        queueName: name,
        jobId: job.id,
        type: job.type,
        attempt: job.attempts,
      });
    });

    queue.on(QUEUE_EVENTS.JOB_PROGRESS, (job) => {
      logger.debug('Job progress in queue', {
        queueName: name,
        jobId: job.id,
        progress: job.progress,
      });
    });

    queue.on(QUEUE_EVENTS.JOB_COMPLETED, (job) => {
      const duration = calculateJobDuration(job);

      logger.info('Job completed in queue', {
        queueName: name,
        jobId: job.id,
        type: job.type,
        duration,
        attempts: job.attempts,
      });
    });

    queue.on(QUEUE_EVENTS.JOB_FAILED, (job) => {
      logger.error('Job failed in queue', {
        queueName: name,
        jobId: job.id,
        type: job.type,
        attempts: job.attempts,
        error: job.error,
      });
    });

    queue.on(QUEUE_EVENTS.JOB_TIMEOUT, (job) => {
      logger.error('Job timed out in queue', {
        queueName: name,
        jobId: job.id,
        type: job.type,
        timeout: job.timeout,
      });
    });

    queue.on(QUEUE_EVENTS.JOB_RETRYING, (job) => {
      logger.warn('Job retrying in queue', {
        queueName: name,
        jobId: job.id,
        type: job.type,
        attempt: job.attempts,
      });
    });

    queue.on(QUEUE_EVENTS.JOB_CANCELLED, (job) => {
      logger.info('Job cancelled in queue', {
        queueName: name,
        jobId: job.id,
        type: job.type,
      });
    });

    queue.on(QUEUE_EVENTS.JOB_DEADLETTER, (job) => {
      logger.warn('Job moved to dead letter queue', {
        queueName: name,
        jobId: job.id,
        type: job.type,
        error: job.error,
      });
    });
  }

  /**
   * Initialize queue manager (start cleanup and metrics intervals)
   * Uses centralized timing constants
   */
  static initialize(): void {
    if (this.cleanupInterval) {
      return;
    }

    // Cleanup old jobs using centralized timing
    this.cleanupInterval = setInterval(() => {
      for (const queue of this.queues.values()) {
        queue.cleanup(TIMING.JOB_CLEANUP_MAX_AGE);
      }
    }, TIMING.CLEANUP_INTERVAL);

    // Log metrics using centralized timing
    this.metricsInterval = setInterval(() => {
      this.logMetrics();
    }, TIMING.METRICS_INTERVAL);

    logger.info('Queue Manager initialized with cleanup and metrics', {
      cleanupInterval: TIMING.CLEANUP_INTERVAL,
      metricsInterval: TIMING.METRICS_INTERVAL,
    });
  }

  /**
   * Log metrics for all queues
   * Centralized metrics reporting
   */
  private static logMetrics(): void {
    for (const [name, queue] of this.queues.entries()) {
      const stats = queue.getStats();
      const metrics = queue.getMetrics();
      const health = queue.healthCheck();

      logger.info('Queue metrics', {
        queueName: name,
        stats,
        metrics: {
          jobsProcessed: metrics.jobsProcessed,
          jobsCompleted: metrics.jobsCompleted,
          jobsFailed: metrics.jobsFailed,
          averageProcessingTime: stats.averageProcessingTime,
          throughput: stats.throughput,
          errorRate: stats.errorRate,
          currentConcurrency: metrics.currentConcurrency,
          peakConcurrency: metrics.peakConcurrency,
        },
        health: health.healthy ? 'healthy' : 'unhealthy',
        issues: health.issues,
      });
    }
  }

  /**
   * Stop all queues (graceful shutdown)
   */
  static async stopAll(): Promise<void> {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }

    if (this.metricsInterval) {
      clearInterval(this.metricsInterval);
      this.metricsInterval = null;
    }

    // Log final metrics
    this.logMetrics();

    const stopPromises = Array.from(this.queues.values()).map(queue => queue.stop());
    await Promise.all(stopPromises);

    this.queues.clear();
    logger.info('All queues stopped');
  }

  /**
   * Get statistics for all queues
   */
  static getAllStats(): Record<string, any> {
    const stats: Record<string, any> = {};
    for (const [name, queue] of this.queues.entries()) {
      stats[name] = queue.getStats();
    }
    return stats;
  }

  /**
   * Get metrics for all queues
   */
  static getAllMetrics(): Record<string, any> {
    const metrics: Record<string, any> = {};
    for (const [name, queue] of this.queues.entries()) {
      metrics[name] = queue.getMetrics();
    }
    return metrics;
  }

  /**
   * Get health status for all queues
   */
  static getAllHealthChecks(): Record<string, { healthy: boolean; issues: string[] }> {
    const health: Record<string, { healthy: boolean; issues: string[] }> = {};
    for (const [name, queue] of this.queues.entries()) {
      health[name] = queue.healthCheck();
    }
    return health;
  }

  /**
   * Get dead letter queues for all queues
   */
  static getAllDeadLetterQueues(): Record<string, any[]> {
    const dlqs: Record<string, any[]> = {};
    for (const [name, queue] of this.queues.entries()) {
      dlqs[name] = queue.getDeadLetterQueue();
    }
    return dlqs;
  }
}
