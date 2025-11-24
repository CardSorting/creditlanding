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

// Job processors - Centralized exports from jobs index
export {
  // Base class and utilities
  BaseJobProcessor,
  type JobExecutionContext,
  type JobResultMetadata,
  // Helper utilities
  executeWithErrorHandling,
  sendCallback,
  createCallbackPayload,
  extractJobMetadata,
  formatDuration,
  extractError,
  formatBatchResult,
  // Job processors
  CardDesignJobProcessor,
  AvatarGenerationJobProcessor,
  TraitGenerationJobProcessor,
  WebhookDeliveryJobProcessor,
  OrderNotificationJobProcessor,
  OrderPostCreationJobProcessor,
  FileUploadJobProcessor,
  DocumentGenerationJobProcessor,
  CreditBatchJobProcessor,
  MaintenanceJobProcessor,
  AnalyticsJobProcessor,
  CacheOperationJobProcessor,
  EventHandlerJobProcessor,
  // Job data types
  type CardDesignJobData,
  type CardDesignJobResult,
  type AvatarGenerationJobData,
  type AvatarGenerationJobResult,
  type TraitGenerationJobData,
  type WebhookDeliveryJobData,
  type WebhookDeliveryJobResult,
  type OrderNotificationJobData,
  type OrderNotificationJobResult,
  type OrderPostCreationJobData,
  type OrderPostCreationJobResult,
  type FileUploadJobData,
  type FileUploadJobResult,
  type DocumentGenerationJobData,
  type DocumentGenerationJobResult,
  type CreditBatchJobData,
  type CreditBatchJobResult,
  type MaintenanceJobData,
  type MaintenanceJobResult,
  type AnalyticsJobData,
  type AnalyticsJobResult,
  type CacheOperationJobData,
  type CacheOperationJobResult,
  type EventHandlerJobData,
} from './jobs';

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

