/**
 * Job Factory
 * Type-safe factory for creating jobs with proper typing
 * Single source of truth for job creation
 */

import { Job, JobPriority, JobStatus } from '../../types';
import { JobProcessorRegistry } from '../registry/JobProcessorRegistry';

/**
 * Job creation options
 */
export interface CreateJobOptions {
  priority?: JobPriority;
  maxAttempts?: number;
  timeout?: number;
  scheduledAt?: Date;
  tags?: string[];
  metadata?: Record<string, any>;
  parentJobId?: string;
}

/**
 * Type-safe job factory
 */
export class JobFactory {
  /**
   * Create a job with type safety
   */
  static create<T>(
    queueName: string,
    data: T,
    options: CreateJobOptions = {}
  ): Omit<Job<T>, 'id' | 'status' | 'attempts' | 'createdAt'> {
    // Validate queue exists
    if (!JobProcessorRegistry.has(queueName)) {
      throw new Error(`Queue "${queueName}" is not registered`);
    }

    const metadata = JobProcessorRegistry.get(queueName);
    if (!metadata) {
      throw new Error(`Queue "${queueName}" metadata not found`);
    }

    return {
      type: queueName,
      data,
      priority: options.priority ?? JobPriority.NORMAL,
      maxAttempts: options.maxAttempts ?? metadata.options.maxAttempts ?? 3,
      timeout: options.timeout ?? metadata.options.defaultTimeout,
      scheduledAt: options.scheduledAt,
      tags: options.tags,
      metadata: options.metadata,
      parentJobId: options.parentJobId,
    };
  }

  /**
   * Create a high-priority job
   */
  static createHighPriority<T>(
    queueName: string,
    data: T,
    options: Omit<CreateJobOptions, 'priority'> = {}
  ): Omit<Job<T>, 'id' | 'status' | 'attempts' | 'createdAt'> {
    return this.create(queueName, data, {
      ...options,
      priority: JobPriority.HIGH,
    });
  }

  /**
   * Create a low-priority job
   */
  static createLowPriority<T>(
    queueName: string,
    data: T,
    options: Omit<CreateJobOptions, 'priority'> = {}
  ): Omit<Job<T>, 'id' | 'status' | 'attempts' | 'createdAt'> {
    return this.create(queueName, data, {
      ...options,
      priority: JobPriority.LOW,
    });
  }

  /**
   * Create a scheduled job
   */
  static createScheduled<T>(
    queueName: string,
    data: T,
    scheduledAt: Date,
    options: Omit<CreateJobOptions, 'scheduledAt'> = {}
  ): Omit<Job<T>, 'id' | 'status' | 'attempts' | 'createdAt'> {
    return this.create(queueName, data, {
      ...options,
      scheduledAt,
    });
  }
}

