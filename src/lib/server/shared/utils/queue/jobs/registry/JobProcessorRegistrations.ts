/**
 * Job Processor Registrations
 * Declarative, metadata-driven registration system
 * Single source of truth for processor registration with reduced boilerplate
 */

import { JobProcessorRegistry } from './JobProcessorRegistry';
import { createJobProcessorMetadata, type JobProcessorMetadataConfig } from './JobProcessorMetadata';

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
 * All job processor configurations (declarative)
 * This is the single source of truth for processor registration
 */
const processorConfigs: JobProcessorMetadataConfig[] = [
  {
    name: 'Trait Generation',
    queueName: 'trait-generation',
    processorClass: TraitGenerationJobProcessor,
    config: 'compute',
    middleware: 'default',
    description: 'Generates drop traits with AI',
  },
  {
    name: 'Card Design',
    queueName: 'card-design',
    processorClass: CardDesignJobProcessor,
    config: 'compute',
    middleware: 'default',
    description: 'Generates card designs with AI',
  },
  {
    name: 'Avatar Generation',
    queueName: 'avatar-generation',
    processorClass: AvatarGenerationJobProcessor,
    config: 'compute',
    middleware: 'default',
    description: 'Generates avatars with AI',
  },
  {
    name: 'Webhook Delivery',
    queueName: 'webhook-delivery',
    processorClass: WebhookDeliveryJobProcessor,
    config: 'notification',
    middleware: 'default',
    description: 'Delivers webhooks asynchronously',
  },
  {
    name: 'Order Notification',
    queueName: 'order-notifications',
    processorClass: OrderNotificationJobProcessor,
    config: 'notification',
    middleware: 'default',
    description: 'Sends order-related notifications',
  },
  {
    name: 'Order Post-Creation',
    queueName: 'order-post-creation',
    processorClass: OrderPostCreationJobProcessor,
    config: 'batch',
    middleware: 'default',
    description: 'Handles post-order creation tasks',
  },
  {
    name: 'File Upload',
    queueName: 'file-upload',
    processorClass: FileUploadJobProcessor,
    config: 'file',
    middleware: 'default',
    description: 'Uploads files to storage asynchronously',
  },
  {
    name: 'Document Generation',
    queueName: 'document-generation',
    processorClass: DocumentGenerationJobProcessor,
    config: 'document',
    middleware: 'default',
    description: 'Generates documents (PDFs, receipts, etc.)',
  },
  {
    name: 'Credit Batch',
    queueName: 'credit-batch',
    processorClass: CreditBatchJobProcessor,
    config: 'batch',
    middleware: 'default',
    description: 'Processes credit operations in batches',
  },
  {
    name: 'Maintenance',
    queueName: 'maintenance',
    processorClass: MaintenanceJobProcessor,
    config: 'maintenance',
    middleware: 'minimal',
    description: 'Runs maintenance and cleanup tasks',
  },
  {
    name: 'Analytics',
    queueName: 'analytics',
    processorClass: AnalyticsJobProcessor,
    config: 'batch',
    middleware: 'default',
    description: 'Generates analytics reports',
  },
  {
    name: 'Cache Operations',
    queueName: 'cache-operations',
    processorClass: CacheOperationJobProcessor,
    config: 'cache',
    middleware: 'minimal',
    description: 'Manages cache operations',
  },
  {
    name: 'Event Handler',
    queueName: 'event-handlers',
    processorClass: EventHandlerJobProcessor,
    config: 'event',
    middleware: 'default',
    description: 'Handles domain events asynchronously',
  },
];

/**
 * Register all job processors
 * Converts declarative configs to registration format
 */
export function registerAllJobProcessors(): void {
  for (const config of processorConfigs) {
    // Skip disabled processors
    if (config.enabled === false) {
      continue;
    }

    try {
      const registration = createJobProcessorMetadata(config);
      JobProcessorRegistry.register(registration);
    } catch (error) {
      throw new Error(
        `Failed to register job processor "${config.name}": ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }
}

