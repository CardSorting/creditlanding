/**
 * Job Processor Initialization
 * Centralized initialization of all job processors
 * Single source of truth for processor setup
 * Includes validation and health checks
 */

import { QueueManager } from '../../QueueManager';
import { JobProcessorRegistry } from '../registry/JobProcessorRegistry';
import { registerAllJobProcessors } from '../registry/JobProcessorRegistrations';
import { initializeServices } from './initializeServices';
import { ConfigurationValidator } from '../config/ConfigurationValidator';
import { serviceHealthChecker, DefaultHealthChecks } from '../health/ServiceHealthChecker';
import logger from '../../../../utils/logger';

/**
 * Initialize all job processors
 * This is the single entry point for processor initialization
 * Services must be initialized first
 */
export async function initializeJobProcessors(): Promise<void> {
  // Initialize services first
  await initializeServices();
  // Register all processors in the registry
  registerAllJobProcessors();

  // Initialize queue manager
  QueueManager.initialize();

  // Register each processor with its queue
  const processors = JobProcessorRegistry.getAll();

  // Validate all configurations first
  const configs = new Map<string, any>();
  for (const [queueName, metadata] of processors) {
    configs.set(queueName, metadata.options);
  }

  const validation = ConfigurationValidator.validateAll(configs);
  if (!validation.valid) {
    const errors = Array.from(validation.results.entries())
      .filter(([_, result]) => !result.valid)
      .map(([name, result]) => `${name}: ${result.errors.join(', ')}`)
      .join('; ');
    throw new Error(`Configuration validation failed: ${errors}`);
  }

  // Register health checks
  for (const healthCheck of DefaultHealthChecks) {
    serviceHealthChecker.register(healthCheck);
  }

  // Register processors
  for (const [queueName, metadata] of processors) {
    try {
      // Get or create queue with configured options
      const queue = QueueManager.getQueue(queueName, metadata.options);

      // Create processor instance
      const processor = metadata.processor();

      // Get middleware
      const middleware = metadata.middleware?.map(mw => mw()).flat() ?? [];

      // Register processor with queue
      queue.process(queueName, processor, middleware);

      logger.info(`Job processor registered`, {
        queueName,
        name: metadata.name,
        description: metadata.description,
        concurrency: metadata.options.concurrency,
        maxAttempts: metadata.options.maxAttempts,
        hasMiddleware: middleware.length > 0,
      });
    } catch (error) {
      logger.error(`Failed to register job processor`, {
        queueName,
        name: metadata.name,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  logger.info(`All job processors initialized`, {
    totalProcessors: processors.size,
    configurationsValidated: true,
    healthChecksRegistered: DefaultHealthChecks.length,
  });
}

