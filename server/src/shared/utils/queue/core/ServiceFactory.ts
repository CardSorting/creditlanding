/**
 * Service Factory
 * Centralized factory for creating queue services
 * Single source of truth for service instantiation
 * 
 * Architecture: Factory pattern for consistent service creation
 * Benefits: DRY principle, centralized creation logic, easier testing, consistent initialization
 */

import { QueueState } from './QueueState';
import { EventManager } from './EventManager';
import { QueueMetrics } from '../types';
import { ServiceConfigBundle, ServiceConfigFactory } from '../config/ServiceConfig';
import { JobLifecycleService } from '../services/JobLifecycleService';
import { QueueProcessingService } from '../services/QueueProcessingService';
import { JobManagementService } from '../services/JobManagementService';
import { RateLimiter } from './RateLimiter';

/**
 * Service bundle containing all queue services
 */
export interface ServiceBundle<T = any> {
  readonly lifecycle: JobLifecycleService<T>;
  readonly processing: QueueProcessingService<T>;
  readonly management: JobManagementService<T>;
}

/**
 * Service dependencies
 * All dependencies required for service creation
 */
export interface ServiceDependencies<T = any> {
  readonly state: QueueState<T>;
  readonly events: EventManager;
  readonly metrics: QueueMetrics;
  readonly rateLimiter: RateLimiter;
}

/**
 * Service Factory
 * Creates and wires up all queue services with consistent configuration
 */
export class ServiceFactory {
  /**
   * Create all services with consistent wiring
   * Single method for creating entire service layer
   */
  static createServices<T = any>(
    dependencies: ServiceDependencies<T>,
    config: ServiceConfigBundle
  ): ServiceBundle<T> {
    const { state, events, metrics } = dependencies;

    // Create lifecycle service
    const lifecycle = new JobLifecycleService<T>(
      state,
      events,
      metrics,
      config.lifecycle
    );

    // Create processing service (depends on lifecycle)
    const processing = new QueueProcessingService<T>(
      state,
      events,
      lifecycle,
      metrics,
      config.processing
    );

    // Create management service
    const management = new JobManagementService<T>(
      state,
      events,
      metrics,
      config.management
    );

    return {
      lifecycle,
      processing,
      management,
    };
  }

  /**
   * Create dependencies bundle
   * Helper method for creating service dependencies
   */
  static createDependencies<T = any>(): ServiceDependencies<T> {
    return {
      state: new QueueState<T>(),
      events: new EventManager(),
      metrics: ServiceFactory.createEmptyMetrics(),
      rateLimiter: new RateLimiter(),
    };
  }

  /**
   * Create empty metrics object
   */
  static createEmptyMetrics(): QueueMetrics {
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
   * Validate service bundle
   * Ensures all services are properly created
   */
  static validateServices<T = any>(services: ServiceBundle<T>): boolean {
    return !!(
      services.lifecycle &&
      services.processing &&
      services.management
    );
  }
}

