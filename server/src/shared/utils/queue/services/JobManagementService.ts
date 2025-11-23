/**
 * Job Management Service
 * Centralized business logic for job management operations
 * Single source of truth for job creation, deduplication, and enqueueing
 * 
 * Architecture: Service layer pattern for business logic separation
 */

import { Job, JobAddOptions, JobPriority, JobStatus } from '../types';
import { QueueState } from '../core/QueueState';
import { EventManager } from '../core/EventManager';
import { createJob } from '../utils/JobFactory';
import { isScheduledForFuture } from '../utils/JobValidator';
import { ERROR_MESSAGES, TIMING } from '../config/QueueConfig';
import logger from '../../logger';

/**
 * Job Management Service
 * Handles all job management operations with centralized logic
 */
export class JobManagementService<T = any> {
  constructor(
    private state: QueueState<T>,
    private events: EventManager,
    private options: {
      maxQueueSize?: number;
      deduplication?: {
        enabled: boolean;
        ttl: number;
        keyGenerator?: (job: Job<any>) => string;
      };
      batchOptions?: {
        size: number;
        timeout: number;
      };
      enableMetrics: boolean;
    },
    private metrics: { jobsProcessed: number; jobsDeduplicated: number; jobsBatched: number }
  ) {}

  /**
   * Add a job to the queue with priority support, deduplication, and backpressure
   */
  async addJob(
    type: string,
    data: T,
    options?: JobAddOptions,
    queueDefaults?: any
  ): Promise<string> {
    // Backpressure check
    if (this.options.maxQueueSize && this.state.getPendingCount() >= this.options.maxQueueSize) {
      throw new Error(
        ERROR_MESSAGES.QUEUE_FULL(this.options.maxQueueSize, this.state.getPendingCount())
      );
    }

    // Deduplication check
    const existingJobId = await this.handleDeduplication(type, data, options);
    if (existingJobId) {
      return existingJobId; // Return existing job ID
    }

    // Create new job
    const job = createJob(type, data, options, queueDefaults);
    this.state.addJob(job);

    // Store deduplication key if enabled
    if (this.options.deduplication?.enabled) {
      const dedupKey = options?.deduplicationKey || this.generateDeduplicationKey(type, data);
      this.state.deduplicationCache.set(dedupKey, {
        jobId: job.id,
        expiresAt: new Date(
          Date.now() + (this.options.deduplication?.ttl || TIMING.DEDUPLICATION_TTL)
        ),
      });
    }

    // Enqueue job
    if (this.options.batchOptions) {
      this.addToBatch(type, job);
    } else {
      this.insertJobByPriority(job);
    }

    // Update metrics
    if (this.options.enableMetrics) {
      this.metrics.jobsProcessed++;
    }

    logger.info('Job added to queue', {
      jobId: job.id,
      type,
      priority: JobPriority[job.priority],
      queueSize: this.state.getPendingCount(),
      scheduledAt: job.scheduledAt,
    });

    // Emit event
    this.events.emitJobAdded(job);

    return job.id;
  }

  /**
   * Handle deduplication logic
   * Returns existing job ID if duplicate found, null otherwise
   */
  private async handleDeduplication(
    type: string,
    data: T,
    options?: JobAddOptions
  ): Promise<string | null> {
    if (!this.options.deduplication?.enabled) {
      return null;
    }

    const dedupKey = options?.deduplicationKey || this.generateDeduplicationKey(type, data);
    const existing = this.state.deduplicationCache.get(dedupKey);

    if (existing) {
      if (existing.expiresAt > new Date()) {
        // Job already exists and hasn't expired
        if (this.options.enableMetrics) {
          this.metrics.jobsDeduplicated++;
        }
        logger.info('Job deduplicated', {
          existingJobId: existing.jobId,
          type,
          dedupKey,
        });
        return existing.jobId;
      } else {
        // Expired, remove it
        this.state.deduplicationCache.delete(dedupKey);
      }
    }

    return null;
  }

  /**
   * Generate deduplication key
   */
  private generateDeduplicationKey(type: string, data: T): string {
    if (this.options.deduplication?.keyGenerator) {
      // Create a temporary job for key generation
      const tempJob = createJob(type, data, undefined, this.options as any);
      return this.options.deduplication.keyGenerator(tempJob);
    }
    // Default: hash type + JSON stringified data
    return `${type}:${JSON.stringify(data)}`;
  }

  /**
   * Add job to batch queue
   */
  private addToBatch(type: string, job: Job<T>): void {
    if (!this.options.batchOptions) return;

    let batchQueue = this.state.batchQueues.get(type);
    if (!batchQueue) {
      batchQueue = { jobs: [] };
      this.state.batchQueues.set(type, batchQueue);
    }

    batchQueue.jobs.push(job);

    // If batch is full, process it immediately
    if (batchQueue.jobs.length >= this.options.batchOptions.size) {
      this.processBatch(type);
    } else {
      // Set timeout to process batch even if not full
      if (!batchQueue.timeoutId) {
        batchQueue.timeoutId = setTimeout(() => {
          this.processBatch(type);
        }, this.options.batchOptions.timeout);
      }
    }
  }

  /**
   * Process a batch of jobs
   */
  private processBatch(type: string): void {
    const batchQueue = this.state.batchQueues.get(type);
    if (!batchQueue || batchQueue.jobs.length === 0) return;

    if (batchQueue.timeoutId) {
      clearTimeout(batchQueue.timeoutId);
      batchQueue.timeoutId = undefined;
    }

    const jobs = batchQueue.jobs.splice(0, this.options.batchOptions!.size);

    if (this.options.enableMetrics) {
      this.metrics.jobsBatched += jobs.length;
    }

    // Add all jobs to priority queue
    for (const job of jobs) {
      this.insertJobByPriority(job);
    }

    this.state.batchQueues.delete(type);
    logger.info('Batch processed', { type, count: jobs.length });
  }

  /**
   * Insert job into priority queue (maintains sorted order)
   */
  insertJobByPriority(job: Job<T>): void {
    if (isScheduledForFuture(job)) {
      // Schedule check for this time
      const delay = job.scheduledAt!.getTime() - Date.now();
      setTimeout(() => {
        if (job.status === JobStatus.PENDING) {
          this.state.addPendingJob(job);
          this.sortPendingJobs();
        }
      }, delay);
      return;
    }

    this.state.addPendingJob(job);
    this.sortPendingJobs();
  }

  /**
   * Sort pending jobs by priority (descending) and creation time (ascending)
   */
  private sortPendingJobs(): void {
    this.state.pendingJobs.sort((a, b) => {
      // First by priority (higher first)
      if (b.priority !== a.priority) {
        return b.priority - a.priority;
      }
      // Then by creation time (older first)
      return a.createdAt.getTime() - b.createdAt.getTime();
    });
  }
}

