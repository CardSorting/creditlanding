/**
 * Job Management Service
 * Centralized business logic for job management operations
 * Single source of truth for job creation, deduplication, and enqueueing
 * 
 * Architecture: Service layer pattern with BaseService for reduced boilerplate
 */

import { Job, JobAddOptions, JobPriority, JobStatus, QueueMetrics } from '../types';
import { QueueState } from '../core/QueueState';
import { EventManager } from '../core/EventManager';
import { BaseService } from '../core/BaseService';
import { JobScheduler } from '../core/JobScheduler';
import { createJob } from '../utils/JobFactory';
import { isScheduledForFuture } from '../utils/JobValidator';
import { ERROR_MESSAGES, TIMING } from '../config/QueueConfig';
import { ManagementServiceConfig } from '../config/ServiceConfig';

/**
 * Job Management Service
 * Handles all job management operations with centralized logic
 * Extends BaseService for common functionality
 */
export class JobManagementService<T = any> extends BaseService<T> {
  constructor(
    state: QueueState<T>,
    events: EventManager,
    metrics: QueueMetrics,
    config: ManagementServiceConfig
  ) {
    super(state, events, metrics, config);
  }
  
  /**
   * Get management config with type safety
   */
  private get managementConfig(): ManagementServiceConfig {
    return this.config as ManagementServiceConfig;
  }

  /**
   * Add a job to the queue with priority support, deduplication, and backpressure
   */
  async addJob(
    type: string,
    data: T,
    options?: JobAddOptions,
    queueDefaults?: any
  ): Promise<string> {
    const state = this.getState();
    const events = this.getEvents();
    
    // Backpressure check
    if (this.managementConfig.maxQueueSize && state.getPendingCount() >= this.managementConfig.maxQueueSize) {
      throw new Error(
        ERROR_MESSAGES.QUEUE_FULL(this.managementConfig.maxQueueSize, state.getPendingCount())
      );
    }

    // Deduplication check
    const existingJobId = await this.handleDeduplication(type, data, options);
    if (existingJobId) {
      return existingJobId; // Return existing job ID
    }

    // Create new job
    const job = createJob(type, data, options, queueDefaults);
    state.addJob(job);

    // Store deduplication key if enabled
    if (this.managementConfig.deduplication?.enabled) {
      const dedupKey = options?.deduplicationKey || this.generateDeduplicationKey(type, data);
      state.deduplicationCache.set(dedupKey, {
        jobId: job.id,
        expiresAt: new Date(
          Date.now() + (this.managementConfig.deduplication?.ttl || TIMING.DEDUPLICATION_TTL)
        ),
      });
    }

    // Enqueue job
    if (this.managementConfig.batchOptions) {
      this.addToBatch(type, job);
    } else {
      this.insertJobByPriority(job);
    }

    // Update metrics using BaseService helper
    this.incrementMetric('jobsProcessed');

    this.logInfo('Job added to queue', {
      jobId: job.id,
      type,
      priority: JobPriority[job.priority],
      queueSize: state.getPendingCount(),
      scheduledAt: job.scheduledAt,
    });

    // Emit event
    events.emitJobAdded(job);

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
    if (!this.managementConfig.deduplication?.enabled) {
      return null;
    }

    const state = this.getState();
    const dedupKey = options?.deduplicationKey || this.generateDeduplicationKey(type, data);
    const existing = state.deduplicationCache.get(dedupKey);

    if (existing) {
      if (existing.expiresAt > new Date()) {
        // Job already exists and hasn't expired
        this.incrementMetric('jobsDeduplicated');
        
        this.logInfo('Job deduplicated', {
          existingJobId: existing.jobId,
          type,
          dedupKey,
        });
        return existing.jobId;
      } else {
        // Expired, remove it
        state.deduplicationCache.delete(dedupKey);
      }
    }

    return null;
  }

  /**
   * Generate deduplication key
   */
  private generateDeduplicationKey(type: string, data: T): string {
    if (this.managementConfig.deduplication?.keyGenerator) {
      // Create a temporary job for key generation
      const tempJob = createJob(type, data, undefined, this.managementConfig as any);
      return this.managementConfig.deduplication.keyGenerator(tempJob);
    }
    // Default: hash type + JSON stringified data
    return `${type}:${JSON.stringify(data)}`;
  }

  /**
   * Add job to batch queue
   */
  private addToBatch(type: string, job: Job<T>): void {
    if (!this.managementConfig.batchOptions) return;

    const state = this.getState();
    let batchQueue = state.batchQueues.get(type);
    if (!batchQueue) {
      batchQueue = { jobs: [] };
      state.batchQueues.set(type, batchQueue);
    }

    batchQueue.jobs.push(job);

    // If batch is full, process it immediately
    if (batchQueue.jobs.length >= this.managementConfig.batchOptions.size) {
      this.processBatch(type);
    } else {
      // Set timeout to process batch even if not full
      if (!batchQueue.timeoutId) {
        batchQueue.timeoutId = setTimeout(() => {
          this.processBatch(type);
        }, this.managementConfig.batchOptions!.timeout);
      }
    }
  }

  /**
   * Process a batch of jobs
   */
  private processBatch(type: string): void {
    const state = this.getState();
    const batchQueue = state.batchQueues.get(type);
    if (!batchQueue || batchQueue.jobs.length === 0) return;

    if (batchQueue.timeoutId) {
      clearTimeout(batchQueue.timeoutId);
      batchQueue.timeoutId = undefined;
    }

    const jobs = batchQueue.jobs.splice(0, this.managementConfig.batchOptions!.size);

    // Update metrics using BaseService helper
    this.updateMetrics((metrics) => {
      metrics.jobsBatched += jobs.length;
    });

    // Add all jobs to priority queue
    for (const job of jobs) {
      this.insertJobByPriority(job);
    }

    state.batchQueues.delete(type);
    this.logInfo('Batch processed', { type, count: jobs.length });
  }

  /**
   * Insert job into priority queue (maintains sorted order)
   */
  insertJobByPriority(job: Job<T>): void {
    const state = this.getState();
    
    // Use centralized scheduler for future jobs
    const scheduledTimeout = JobScheduler.scheduleJob(job, state, () => {
      this.sortPendingJobs();
    });
    
    if (scheduledTimeout) {
      return; // Job scheduled for future
    }

    state.addPendingJob(job);
    this.sortPendingJobs();
  }

  /**
   * Sort pending jobs by priority (descending) and creation time (ascending)
   */
  private sortPendingJobs(): void {
    const state = this.getState();
    state.pendingJobs.sort((a, b) => {
      // First by priority (higher first)
      if (b.priority !== a.priority) {
        return b.priority - a.priority;
      }
      // Then by creation time (older first)
      return a.createdAt.getTime() - b.createdAt.getTime();
    });
  }
}

