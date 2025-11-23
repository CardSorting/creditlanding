/**
 * Job Processor Registrations
 * Centralized registration of all job processors
 * Single source of truth for processor registration
 */

import { JobProcessorRegistry } from './JobProcessorRegistry';
import { JobConfigurations, StandardMiddleware } from './JobConfigurations';
import type { JobProcessorMetadata } from './JobProcessorRegistry';

// Import all processors
import { CardDesignJobProcessor } from '../CardDesignJob';
import { AvatarGenerationJobProcessor } from '../AvatarGenerationJob';
import { TraitGenerationJobProcessor } from '../TraitGenerationJob';
import { WebhookDeliveryJobProcessor } from '../WebhookDeliveryJob';
import { OrderNotificationJobProcessor } from '../OrderNotificationJob';
import { OrderPostCreationJobProcessor } from '../OrderPostCreationJob';
import { FileUploadJobProcessor } from '../FileUploadJob';
import { DocumentGenerationJobProcessor } from '../DocumentGenerationJob';
import { CreditBatchJobProcessor } from '../CreditBatchJob';
import { MaintenanceJobProcessor } from '../MaintenanceJob';
import { AnalyticsJobProcessor } from '../AnalyticsJob';
import { CacheOperationJobProcessor } from '../CacheOperationJob';
import { EventHandlerJobProcessor } from '../EventHandlerJob';

/**
 * Register all job processors
 * This is the single source of truth for processor registration
 */
export function registerAllJobProcessors(): void {
  const registrations: JobProcessorMetadata[] = [
    {
      name: 'Trait Generation',
      queueName: 'trait-generation',
      processor: () => new TraitGenerationJobProcessor(),
      options: JobConfigurations.compute(),
      middleware: [StandardMiddleware.default],
      description: 'Generates drop traits with AI',
    },
    {
      name: 'Card Design',
      queueName: 'card-design',
      processor: () => new CardDesignJobProcessor(),
      options: JobConfigurations.compute(),
      middleware: [StandardMiddleware.default],
      description: 'Generates card designs with AI',
    },
    {
      name: 'Avatar Generation',
      queueName: 'avatar-generation',
      processor: () => new AvatarGenerationJobProcessor(),
      options: JobConfigurations.compute(),
      middleware: [StandardMiddleware.default],
      description: 'Generates avatars with AI',
    },
    {
      name: 'Webhook Delivery',
      queueName: 'webhook-delivery',
      processor: () => new WebhookDeliveryJobProcessor(),
      options: JobConfigurations.notification(),
      middleware: [StandardMiddleware.default],
      description: 'Delivers webhooks asynchronously',
    },
    {
      name: 'Order Notification',
      queueName: 'order-notifications',
      processor: () => new OrderNotificationJobProcessor(),
      options: JobConfigurations.notification(),
      middleware: [StandardMiddleware.default],
      description: 'Sends order-related notifications',
    },
    {
      name: 'Order Post-Creation',
      queueName: 'order-post-creation',
      processor: () => new OrderPostCreationJobProcessor(),
      options: JobConfigurations.batch(),
      middleware: [StandardMiddleware.default],
      description: 'Handles post-order creation tasks',
    },
    {
      name: 'File Upload',
      queueName: 'file-upload',
      processor: () => new FileUploadJobProcessor(),
      options: JobConfigurations.file(),
      middleware: [StandardMiddleware.default],
      description: 'Uploads files to storage asynchronously',
    },
    {
      name: 'Document Generation',
      queueName: 'document-generation',
      processor: () => new DocumentGenerationJobProcessor(),
      options: JobConfigurations.document(),
      middleware: [StandardMiddleware.default],
      description: 'Generates documents (PDFs, receipts, etc.)',
    },
    {
      name: 'Credit Batch',
      queueName: 'credit-batch',
      processor: () => new CreditBatchJobProcessor(),
      options: JobConfigurations.batch(),
      middleware: [StandardMiddleware.default],
      description: 'Processes credit operations in batches',
    },
    {
      name: 'Maintenance',
      queueName: 'maintenance',
      processor: () => new MaintenanceJobProcessor(),
      options: JobConfigurations.maintenance(),
      middleware: [StandardMiddleware.minimal],
      description: 'Runs maintenance and cleanup tasks',
    },
    {
      name: 'Analytics',
      queueName: 'analytics',
      processor: () => new AnalyticsJobProcessor(),
      options: JobConfigurations.batch(),
      middleware: [StandardMiddleware.default],
      description: 'Generates analytics reports',
    },
    {
      name: 'Cache Operations',
      queueName: 'cache-operations',
      processor: () => new CacheOperationJobProcessor(),
      options: JobConfigurations.cache(),
      middleware: [StandardMiddleware.minimal],
      description: 'Manages cache operations',
    },
    {
      name: 'Event Handler',
      queueName: 'event-handlers',
      processor: () => new EventHandlerJobProcessor(),
      options: JobConfigurations.event(),
      middleware: [StandardMiddleware.default],
      description: 'Handles domain events asynchronously',
    },
  ];

  // Register all processors
  for (const registration of registrations) {
    JobProcessorRegistry.register(registration);
  }
}

