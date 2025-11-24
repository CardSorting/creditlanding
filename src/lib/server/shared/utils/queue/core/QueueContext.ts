/**
 * Queue Context
 * Centralized single source of truth for all queue dependencies and state
 * Provides unified access to all queue components following dependency injection pattern
 * 
 * Architecture: Context pattern with ServiceFactory for centralized dependency management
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
import { ServiceFactory, ServiceBundle, ServiceDependencies } from './ServiceFactory';
import { ServiceConfigFactory } from '../config/ServiceConfig';

/**
 * Queue Context
 * Centralized container for all queue dependencies
 * Single source of truth for accessing queue components
 * Uses ServiceFactory for consistent service creation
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
    // Merge options with defaults
    this.options = mergeQueueOptions(options);
    
    // Create dependencies using ServiceFactory
    const dependencies: ServiceDependencies<T> = ServiceFactory.createDependencies<T>();
    
    // Assign dependencies
    this.state = dependencies.state;
    this.events = dependencies.events;
    this.metrics = dependencies.metrics;
    this.rateLimiter = dependencies.rateLimiter;

    // Create service configuration from queue options
    const serviceConfig = ServiceConfigFactory.createFromQueueOptions(this.options);

    // Create all services using ServiceFactory
    const services: ServiceBundle<T> = ServiceFactory.createServices<T>(
      dependencies,
      serviceConfig
    );
    
    // Assign services
    this.lifecycle = services.lifecycle;
    this.processing = services.processing;
    this.management = services.management;

    // Validate services
    if (!ServiceFactory.validateServices(services)) {
      throw new Error('Failed to initialize queue services');
    }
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

