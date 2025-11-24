/**
 * Job Processor Registry
 * Centralized registration and management of all job processors
 * Single source of truth for job processor configuration
 */

import { BaseJobProcessor, JobExecutionContext } from '../BaseJobProcessor';
import { QueueOptions } from '../../types';
import { JobMiddleware } from '../../types';

/**
 * Job processor metadata
 */
export interface JobProcessorMetadata {
  name: string;
  queueName: string;
  processor: () => BaseJobProcessor<any>;
  options: QueueOptions;
  middleware?: (() => JobMiddleware<any>[])[];
  description?: string;
}

/**
 * Job Processor Registry
 * Centralized registry for all job processors with their configurations
 */
class JobProcessorRegistryClass {
  private readonly processors = new Map<string, JobProcessorMetadata>();

  /**
   * Register a job processor with its configuration
   */
  register<T = any>(metadata: JobProcessorMetadata): void {
    if (this.processors.has(metadata.queueName)) {
      throw new Error(`Job processor for queue "${metadata.queueName}" is already registered`);
    }

    this.processors.set(metadata.queueName, metadata);
  }

  /**
   * Get processor metadata by queue name
   */
  get(queueName: string): JobProcessorMetadata | undefined {
    return this.processors.get(queueName);
  }

  /**
   * Get all registered processors
   */
  getAll(): Map<string, JobProcessorMetadata> {
    return new Map(this.processors);
  }

  /**
   * Get all queue names
   */
  getQueueNames(): string[] {
    return Array.from(this.processors.keys());
  }

  /**
   * Check if a processor is registered
   */
  has(queueName: string): boolean {
    return this.processors.has(queueName);
  }

  /**
   * Clear all registrations
   */
  clear(): void {
    this.processors.clear();
  }

  /**
   * Get processor instance
   */
  createProcessor(queueName: string): BaseJobProcessor<any> | undefined {
    const metadata = this.get(queueName);
    return metadata ? metadata.processor() : undefined;
  }
}

/**
 * Singleton instance
 */
export const JobProcessorRegistry = new JobProcessorRegistryClass();

