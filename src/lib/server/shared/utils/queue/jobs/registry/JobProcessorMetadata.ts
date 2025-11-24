/**
 * Job Processor Metadata System
 * Declarative metadata-driven job processor registration
 * Eliminates boilerplate and provides single source of truth
 */

import { BaseJobProcessor } from '../BaseJobProcessor';
import { QueueOptions } from '../../types';
import { JobMiddleware } from '../../types';
import { JobConfigurations, StandardMiddleware } from './JobConfigurations';

/**
 * Job processor class constructor
 */
export type JobProcessorConstructor<T = any> = new () => BaseJobProcessor<T>;

/**
 * Job processor metadata (declarative)
 */
export interface JobProcessorMetadataConfig {
  /** Human-readable name */
  name: string;
  /** Queue name (must be unique) */
  queueName: string;
  /** Processor class constructor */
  processorClass: JobProcessorConstructor;
  /** Queue configuration (preset name or custom options) */
  config?: QueueOptions | keyof typeof JobConfigurations;
  /** Middleware (preset name or custom middleware) */
  middleware?: (() => JobMiddleware<any>[])[] | keyof typeof StandardMiddleware;
  /** Description */
  description?: string;
  /** Priority (higher = more important) */
  priority?: number;
  /** Whether processor is enabled */
  enabled?: boolean;
}

/**
 * Convert metadata config to registration format
 */
export function createJobProcessorMetadata(
  config: JobProcessorMetadataConfig
): {
  name: string;
  queueName: string;
  processor: () => BaseJobProcessor<any>;
  options: QueueOptions;
  middleware?: (() => JobMiddleware<any>[])[];
  description?: string;
} {
  // Get queue options
  let options: QueueOptions;
  if (typeof config.config === 'string') {
    // Use preset configuration
    const preset = JobConfigurations[config.config];
    if (!preset) {
      throw new Error(`Unknown configuration preset: ${config.config}`);
    }
    options = preset();
  } else if (config.config) {
    // Use custom configuration
    options = config.config;
  } else {
    // Use default configuration
    options = JobConfigurations.batch();
  }

  // Get middleware
  let middleware: (() => JobMiddleware<any>[])[] | undefined;
  if (typeof config.middleware === 'string') {
    // Use preset middleware
    const preset = StandardMiddleware[config.middleware];
    if (!preset) {
      throw new Error(`Unknown middleware preset: ${config.middleware}`);
    }
    middleware = [preset];
  } else if (config.middleware) {
    // Use custom middleware
    middleware = config.middleware;
  } else {
    // Use default middleware
    middleware = [StandardMiddleware.default];
  }

  return {
    name: config.name,
    queueName: config.queueName,
    processor: () => new config.processorClass(),
    options,
    middleware,
    description: config.description,
  };
}

