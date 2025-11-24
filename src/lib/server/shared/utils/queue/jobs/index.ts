/**
 * Job Processors Index
 * Centralized exports for all job processors
 * Single source of truth for job processor registration
 */

// Base class
export { BaseJobProcessor, JobProcessorError, JobValidationError, JobTimeoutError } from './BaseJobProcessor';
export type { JobExecutionContext, JobResultMetadata } from './BaseJobProcessor';

// Registry system
export { JobProcessorRegistry } from './registry/JobProcessorRegistry';
export type { JobProcessorMetadata } from './registry/JobProcessorRegistry';
export { JobConfigurations, StandardMiddleware } from './registry/JobConfigurations';
export { registerAllJobProcessors } from './registry/JobProcessorRegistrations';

// Initialization
export { initializeJobProcessors } from './initialization/initializeJobProcessors';

// Service locator
export { ServiceLocator, ServiceNames } from './services/ServiceLocator';

// Job factory
export { JobFactory } from './factory/JobFactory';
export type { CreateJobOptions } from './factory/JobFactory';

// Helper utilities
export * from './utils/JobProcessorHelpers';

// Error handling
export * from './errors';

// Validation
export * from './validation';

// Health checks
export * from './health';

// Configuration validation
export * from './config';

// Job processors
export { CardDesignJobProcessor } from './CardDesignJob';
export type { CardDesignJobData, CardDesignJobResult } from './CardDesignJob';

export { AvatarGenerationJobProcessor } from './AvatarGenerationJob';
export type { AvatarGenerationJobData, AvatarGenerationJobResult } from './AvatarGenerationJob';

export { TraitGenerationJobProcessor } from './TraitGenerationJob';
export type { TraitGenerationJobData } from './TraitGenerationJob';

export { WebhookDeliveryJobProcessor } from './WebhookDeliveryJob';
export type { WebhookDeliveryJobData, WebhookDeliveryJobResult } from './WebhookDeliveryJob';

export { OrderNotificationJobProcessor } from './OrderNotificationJob';
export type { OrderNotificationJobData, OrderNotificationJobResult } from './OrderNotificationJob';

export { OrderPostCreationJobProcessor } from './OrderPostCreationJob';
export type { OrderPostCreationJobData, OrderPostCreationJobResult } from './OrderPostCreationJob';

export { FileUploadJobProcessor } from './FileUploadJob';
export type { FileUploadJobData, FileUploadJobResult } from './FileUploadJob';

export { DocumentGenerationJobProcessor } from './DocumentGenerationJob';
export type { DocumentGenerationJobData, DocumentGenerationJobResult } from './DocumentGenerationJob';

export { CreditBatchJobProcessor } from './CreditBatchJob';
export type { CreditBatchJobData, CreditBatchJobResult } from './CreditBatchJob';

export { MaintenanceJobProcessor } from './MaintenanceJob';
export type { MaintenanceJobData, MaintenanceJobResult } from './MaintenanceJob';

export { AnalyticsJobProcessor } from './AnalyticsJob';
export type { AnalyticsJobData, AnalyticsJobResult } from './AnalyticsJob';

export { CacheOperationJobProcessor } from './CacheOperationJob';
export type { CacheOperationJobData, CacheOperationJobResult } from './CacheOperationJob';

export { EventHandlerJobProcessor } from './EventHandlerJob';
export type { EventHandlerJobData } from './EventHandlerJob';

