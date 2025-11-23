/**
 * Queue Context
 * Centralized single source of truth for all queue dependencies and state
 * Provides unified access to all queue components following dependency injection pattern
 * 
 * Architecture: Context pattern for centralized dependency management
 * Benefits: Single source of truth, reduced coupling, easier testing, better maintainability
 */

import { QueueState } from './QueueState';
import { EventManager } from './EventManager';
import { QueueMetrics, QueueOptions } from '../types';
import { JobLifecycleService } from '../services/JobLifecycleService';
import { QueueProcessingService } from '../services/QueueProcessingService';
import { JobManagementService } from '../services/JobManagementService';
import { RateLimiter } from './RateLimiter';
import { mergeQueueOptions } from '../config/QueueConfig';

/**
 * Queue Context
 * Centralized container for all queue dependencies
 * Single source of truth for accessing queue components
 */
export class QueueContext<T = any> {
  // Core state and event management
  public readonly state: QueueState<T>;
  public readonly events: EventManager;
  public readonly metrics: QueueMetrics;
  public readonly options: ReturnType<typeof mergeQueueOptions>;
  
  // Service layer (business logic)
  public readonly lifecycle: JobLifecycleService<T>;
  public readonly processing: QueueProcessingService<T>;
  public readonly management: JobManagementService<T>;
  
  // Feature managers
  public readonly rateLimiter: RateLimiter;

  constructor(options: QueueOptions = {}) {
    // Initialize core components
    this.options = mergeQueueOptions(options);
    this.state = new QueueState<T>();
    this.events = new EventManager();
    this.metrics = this.createEmptyMetrics();
    this.rateLimiter = new RateLimiter();

    // Initialize service layer with context
    this.lifecycle = new JobLifecycleService(
      this.state,
      this.events,
      this.metrics,
      this.options.enableMetrics
    );

    this.processing = new QueueProcessingService(
      this.state,
      this.events,
      this.lifecycle,
      this.metrics,
      {
        concurrency: this.options.concurrency,
        defaultTimeout: this.options.defaultTimeout,
        enableMetrics: this.options.enableMetrics,
        retryBackoff: this.options.retryBackoff,
        retryDelay: this.options.retryDelay,
      }
    );

    this.management = new JobManagementService(
      this.state,
      this.events,
      {
        maxQueueSize: this.options.maxQueueSize,
        deduplication: this.options.deduplication,
        batchOptions: this.options.batchOptions,
        enableMetrics: this.options.enableMetrics,
      },
      this.metrics
    );
  }

  /**
   * Create empty metrics object
   */
  private createEmptyMetrics(): QueueMetrics {
    return {
      jobsProcessed: 0,
      jobsFailed: 0,
      jobsCompleted: 0,
      totalProcessingTime: 0,
      totalWaitTime: 0,
      peakConcurrency: 0,
      currentConcurrency: 0,
      jobsDeduplicated: 0,
      jobsBatched: 0,
      circuitBreakerTrips: 0,
    };
  }

  /**
   * Get all context components for advanced usage
   */
  getComponents() {
    return {
      state: this.state,
      events: this.events,
      metrics: this.metrics,
      options: this.options,
      lifecycle: this.lifecycle,
      processing: this.processing,
      management: this.management,
      rateLimiter: this.rateLimiter,
    };
  }

  /**
   * Cleanup all context resources
   */
  cleanup(): void {
    this.state.clear();
    this.rateLimiter.reset();
    // Remove all event listeners
    this.events.removeAllListeners();
  }
}

