/**
 * Queue System
 * Production-ready in-memory queue implementation
 * Following industry best practices: priority, timeouts, rate limiting, DLQ, metrics,
 * middleware, circuit breaker, deduplication, batching, backpressure
 * 
 * Architecture:
 * - Centralized configuration (QueueConfig) - Single source of truth
 * - Centralized state management (QueueState) - Single source of truth for state
 * - Job state machine (JobStateMachine) - Centralized state transitions
 * - Event manager (EventManager) - Centralized event handling
 * - Service layer (JobLifecycleService, QueueProcessingService, JobManagementService) - Business logic separation
 * - Utility functions for common operations (JobFactory, MetricsCalculator, etc.)
 * - Type guards for runtime type safety
 */

// Core queue classes
export { InMemoryQueue } from './InMemoryQueue';
export { QueueManager } from './QueueManager';

// Job processors
export { TraitGenerationJobProcessor } from './jobs/TraitGenerationJob';
export type { TraitGenerationJobData } from './jobs/TraitGenerationJob';
export { CardDesignJobProcessor } from './jobs/CardDesignJob';
export type { CardDesignJobData, CardDesignJobResult } from './jobs/CardDesignJob';
export { AvatarGenerationJobProcessor } from './jobs/AvatarGenerationJob';
export type { AvatarGenerationJobData, AvatarGenerationJobResult } from './jobs/AvatarGenerationJob';
export { WebhookDeliveryJobProcessor } from './jobs/WebhookDeliveryJob';
export type { WebhookDeliveryJobData, WebhookDeliveryJobResult } from './jobs/WebhookDeliveryJob';
export { OrderNotificationJobProcessor } from './jobs/OrderNotificationJob';
export type { OrderNotificationJobData, OrderNotificationJobResult } from './jobs/OrderNotificationJob';
export { OrderPostCreationJobProcessor } from './jobs/OrderPostCreationJob';
export type { OrderPostCreationJobData, OrderPostCreationJobResult } from './jobs/OrderPostCreationJob';
export { EventHandlerJobProcessor } from './jobs/EventHandlerJob';
export type { EventHandlerJobData } from './jobs/EventHandlerJob';
export { FileUploadJobProcessor } from './jobs/FileUploadJob';
export type { FileUploadJobData, FileUploadJobResult } from './jobs/FileUploadJob';
export { DocumentGenerationJobProcessor } from './jobs/DocumentGenerationJob';
export type { DocumentGenerationJobData, DocumentGenerationJobResult } from './jobs/DocumentGenerationJob';
export { CreditBatchJobProcessor } from './jobs/CreditBatchJob';
export type { CreditBatchJobData, CreditBatchJobResult } from './jobs/CreditBatchJob';
export { MaintenanceJobProcessor } from './jobs/MaintenanceJob';
export type { MaintenanceJobData, MaintenanceJobResult } from './jobs/MaintenanceJob';
export { AnalyticsJobProcessor } from './jobs/AnalyticsJob';
export type { AnalyticsJobData, AnalyticsJobResult } from './jobs/AnalyticsJob';
export { CacheOperationJobProcessor } from './jobs/CacheOperationJob';
export type { CacheOperationJobData, CacheOperationJobResult } from './jobs/CacheOperationJob';

// Circuit breaker
export { CircuitBreaker } from './utils/CircuitBreaker';

// Middleware
export {
  JobMiddlewareChain,
  loggingMiddleware,
  timingMiddleware,
  validationMiddleware,
  retryTrackingMiddleware,
} from './middleware/JobMiddleware';

// Configuration (centralized constants)
export {
  DEFAULT_QUEUE_CONFIG,
  TIMING,
  CIRCUIT_BREAKER_DEFAULTS,
  BATCH_DEFAULTS,
  DEDUPLICATION_DEFAULTS,
  HEALTH_THRESHOLDS,
  ERROR_MESSAGES,
  QUEUE_EVENTS,
  mergeQueueOptions,
} from './config/QueueConfig';

// Utilities
export {
  createJob,
  resetJobForReplay,
  calculateJobDuration,
  calculateWaitTime,
} from './utils/JobFactory';

export {
  canProcessJob,
  isScheduledForFuture,
  canRetryJob,
} from './utils/JobValidator';

export {
  calculateStats,
  updateMetricsOnCompletion,
  updateMetricsOnFailure,
  updateConcurrencyMetrics,
  createEmptyMetrics,
} from './utils/MetricsCalculator';

// Type guards
export {
  isPendingJob,
  isProcessingJob,
  isCompletedJob,
  isFailedJob,
  isTimeoutJob,
  isRetryingJob,
  isCancelledJob,
  isTerminalJob,
  isErrorJob,
  isProcessableJob,
  hasTimeoutHandler,
  hasProgressHandler,
} from './utils/TypeGuards';

// Core components (for advanced usage)
export { QueueState } from './core/QueueState';
export { JobStateMachine } from './core/JobStateMachine';
export { EventManager } from './core/EventManager';
export { TimeoutManager } from './core/TimeoutManager';
export { RetryManager } from './core/RetryManager';
export { RateLimiter } from './core/RateLimiter';
export { JobScheduler } from './core/JobScheduler';
export { OperationRegistry } from './core/OperationRegistry';
export { QueueContext } from './core/QueueContext';
export { OperationDispatcher } from './core/OperationDispatcher';
export { BaseService } from './core/BaseService';

// Service layer (for advanced usage)
export { JobLifecycleService } from './services/JobLifecycleService';
export { QueueProcessingService } from './services/QueueProcessingService';
export { JobManagementService } from './services/JobManagementService';

// Service Factory and Config
export { ServiceFactory } from './core/ServiceFactory';
export type { ServiceBundle, ServiceDependencies } from './core/ServiceFactory';
export { ServiceConfigFactory } from './config/ServiceConfig';
export type {
  BaseServiceConfig,
  LifecycleServiceConfig,
  ProcessingServiceConfig,
  ManagementServiceConfig,
  ServiceConfigBundle,
} from './config/ServiceConfig';

// Validation utilities
export { ValidationHelper } from './utils/ValidationHelper';
export type { ValidationResult } from './utils/ValidationHelper';

// Constants
export * from './constants';

// Types
export * from './types';

