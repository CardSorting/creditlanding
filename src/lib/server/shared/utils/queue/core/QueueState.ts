/**
 * Queue State Manager
 * Centralized state management for queue operations
 * Single source of truth for all queue state
 * 
 * Architecture: State container pattern following Redux/Flux principles
 */

import { Job, JobStatus, JobPriority } from '../types';

/**
 * Processing job state
 */
export interface ProcessingJobState {
  job: Job<any>;
  timeoutId?: NodeJS.Timeout;
}

/**
 * Batch queue state
 */
export interface BatchQueueState {
  jobs: Job<any>[];
  timeoutId?: NodeJS.Timeout;
}

/**
 * Deduplication cache entry
 */
export interface DeduplicationEntry {
  jobId: string;
  expiresAt: Date;
}

/**
 * Rate limit state
 */
export interface RateLimitState {
  count: number;
  resetAt: Date;
}

/**
 * Centralized queue state container
 * All queue state is managed through this single source of truth
 */
export class QueueState<T = any> {
  // Core job storage
  public readonly jobs = new Map<string, Job<T>>();
  public readonly pendingJobs: Job<T>[] = [];
  public readonly processingJobs = new Map<string, ProcessingJobState>();
  public readonly deadLetterQueue: Job<T>[] = [];
  public readonly jobResults = new Map<string, any>();

  // Processor and middleware storage
  public readonly processors = new Map<string, any>();
  public readonly middlewareChains = new Map<string, any>();
  public readonly circuitBreakers = new Map<string, any>();

  // Feature-specific state
  public readonly deduplicationCache = new Map<string, DeduplicationEntry>();
  public readonly batchQueues = new Map<string, BatchQueueState>();
  public rateLimitState: RateLimitState | null = null;

  // Processing control state
  public isProcessing: boolean = false;
  public processingInterval: NodeJS.Timeout | null = null;
  public isPaused: boolean = false;

  /**
   * Get job by ID
   */
  getJob(jobId: string): Job<T> | undefined {
    return this.jobs.get(jobId);
  }

  /**
   * Add job to storage
   */
  addJob(job: Job<T>): void {
    this.jobs.set(job.id, job);
  }

  /**
   * Remove job from storage
   */
  removeJob(jobId: string): boolean {
    return this.jobs.delete(jobId);
  }

  /**
   * Get all jobs
   */
  getAllJobs(): Job<T>[] {
    return Array.from(this.jobs.values());
  }

  /**
   * Get jobs by status
   */
  getJobsByStatus(status: JobStatus): Job<T>[] {
    return this.getAllJobs().filter(job => job.status === status);
  }

  /**
   * Get pending jobs count
   */
  getPendingCount(): number {
    return this.pendingJobs.length;
  }

  /**
   * Get processing jobs count
   */
  getProcessingCount(): number {
    return this.processingJobs.size;
  }

  /**
   * Add job to pending queue
   */
  addPendingJob(job: Job<T>): void {
    this.pendingJobs.push(job);
  }

  /**
   * Remove job from pending queue
   */
  removePendingJob(jobId: string): Job<T> | undefined {
    const index = this.pendingJobs.findIndex(j => j.id === jobId);
    if (index !== -1) {
      return this.pendingJobs.splice(index, 1)[0];
    }
    return undefined;
  }

  /**
   * Get next pending job (without removing)
   */
  peekNextPendingJob(): Job<T> | undefined {
    return this.pendingJobs[0];
  }

  /**
   * Shift next pending job (removes from queue)
   */
  shiftNextPendingJob(): Job<T> | undefined {
    return this.pendingJobs.shift();
  }

  /**
   * Add job to processing
   */
  addProcessingJob(jobId: string, state: ProcessingJobState): void {
    this.processingJobs.set(jobId, state);
  }

  /**
   * Remove job from processing
   */
  removeProcessingJob(jobId: string): ProcessingJobState | undefined {
    const state = this.processingJobs.get(jobId);
    if (state) {
      this.processingJobs.delete(jobId);
    }
    return state;
  }

  /**
   * Get processing job state
   */
  getProcessingJob(jobId: string): ProcessingJobState | undefined {
    return this.processingJobs.get(jobId);
  }

  /**
   * Add job to dead letter queue
   */
  addToDeadLetterQueue(job: Job<T>): void {
    this.deadLetterQueue.push(job);
  }

  /**
   * Remove job from dead letter queue
   */
  removeFromDeadLetterQueue(jobId: string): Job<T> | undefined {
    const index = this.deadLetterQueue.findIndex(j => j.id === jobId);
    if (index !== -1) {
      return this.deadLetterQueue.splice(index, 1)[0];
    }
    return undefined;
  }

  /**
   * Clear all state (for testing/cleanup)
   */
  clear(): void {
    this.jobs.clear();
    this.pendingJobs.length = 0;
    this.processingJobs.clear();
    this.deadLetterQueue.length = 0;
    this.jobResults.clear();
    this.processors.clear();
    this.middlewareChains.clear();
    this.circuitBreakers.clear();
    this.deduplicationCache.clear();
    this.batchQueues.clear();
    this.rateLimitState = null;
    this.isProcessing = false;
    if (this.processingInterval) {
      clearTimeout(this.processingInterval);
      this.processingInterval = null;
    }
    this.isPaused = false;
  }
}

