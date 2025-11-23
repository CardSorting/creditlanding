/**
 * Event Manager
 * Centralized event emission and handling
 * Single source of truth for all queue events
 * 
 * Architecture: Event delegation pattern with type safety
 */

import { EventEmitter } from 'events';
import { Job } from '../types';
import { QUEUE_EVENTS } from '../config/QueueConfig';
import logger from '../../logger';

/**
 * Event Manager
 * Centralizes all event emission logic with consistent structure
 * Can be used standalone or composed with other EventEmitters
 */
export class EventManager extends EventEmitter {
  /**
   * Emit job added event
   */
  emitJobAdded(job: Job): void {
    this.emit(QUEUE_EVENTS.JOB_ADDED, job);
    logger.debug('Job added event emitted', { jobId: job.id, type: job.type });
  }

  /**
   * Emit job processing event
   */
  emitJobProcessing(job: Job): void {
    this.emit(QUEUE_EVENTS.JOB_PROCESSING, job);
    logger.debug('Job processing event emitted', { jobId: job.id, type: job.type });
  }

  /**
   * Emit job progress event
   */
  emitJobProgress(job: Job): void {
    this.emit(QUEUE_EVENTS.JOB_PROGRESS, job);
    logger.debug('Job progress event emitted', { jobId: job.id, progress: job.progress });
  }

  /**
   * Emit job completed event
   */
  emitJobCompleted(job: Job): void {
    this.emit(QUEUE_EVENTS.JOB_COMPLETED, job);
    logger.debug('Job completed event emitted', { jobId: job.id, type: job.type });
  }

  /**
   * Emit job failed event
   */
  emitJobFailed(job: Job): void {
    this.emit(QUEUE_EVENTS.JOB_FAILED, job);
    logger.debug('Job failed event emitted', { jobId: job.id, type: job.type, error: job.error });
  }

  /**
   * Emit job timeout event
   */
  emitJobTimeout(job: Job): void {
    this.emit(QUEUE_EVENTS.JOB_TIMEOUT, job);
    logger.debug('Job timeout event emitted', { jobId: job.id, type: job.type });
  }

  /**
   * Emit job retrying event
   */
  emitJobRetrying(job: Job): void {
    this.emit(QUEUE_EVENTS.JOB_RETRYING, job);
    logger.debug('Job retrying event emitted', { jobId: job.id, type: job.type });
  }

  /**
   * Emit job cancelled event
   */
  emitJobCancelled(job: Job): void {
    this.emit(QUEUE_EVENTS.JOB_CANCELLED, job);
    logger.debug('Job cancelled event emitted', { jobId: job.id, type: job.type });
  }

  /**
   * Emit job dead letter event
   */
  emitJobDeadLetter(job: Job): void {
    this.emit(QUEUE_EVENTS.JOB_DEADLETTER, job);
    logger.debug('Job dead letter event emitted', { jobId: job.id, type: job.type });
  }

  /**
   * Emit queue paused event
   */
  emitQueuePaused(): void {
    this.emit(QUEUE_EVENTS.QUEUE_PAUSED);
    logger.debug('Queue paused event emitted');
  }

  /**
   * Emit queue resumed event
   */
  emitQueueResumed(): void {
    this.emit(QUEUE_EVENTS.QUEUE_RESUMED);
    logger.debug('Queue resumed event emitted');
  }

  /**
   * Safely emit event with error handling
   */
  safeEmit(event: string, ...args: any[]): boolean {
    try {
      return this.emit(event, ...args);
    } catch (error) {
      logger.error('Error emitting event', {
        event,
        error: error instanceof Error ? error.message : String(error),
      });
      return false;
    }
  }
}

