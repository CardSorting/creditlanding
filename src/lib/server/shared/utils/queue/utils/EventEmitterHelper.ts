/**
 * Event Emitter Helper
 * Centralized event emission utilities
 * Reduces boilerplate and ensures consistent event structure
 */

import { EventEmitter } from 'events';
import { Job } from '../types';
import { QUEUE_EVENTS } from '../config/QueueConfig';
import { calculateJobDuration, calculateWaitTime } from './JobFactory';

/**
 * Emit job event with consistent structure
 */
export function emitJobEvent<T>(
  emitter: EventEmitter,
  eventName: string,
  job: Job<T>,
  additionalData?: Record<string, any>
): void {
  emitter.emit(eventName, {
    ...job,
    ...additionalData,
  });
}

/**
 * Setup standard event listeners for a queue
 * Returns cleanup function
 */
export function setupStandardEventListeners<T>(
  emitter: EventEmitter,
  queueName: string,
  onEvent?: (event: string, job: Job<T>, data?: any) => void
): () => void {
  const listeners: Array<{ event: string; handler: (...args: any[]) => void }> = [];

  const createListener = (event: string) => {
    const handler = (job: Job<T>) => {
      const eventData: Record<string, any> = {
        queueName,
        jobId: job.id,
        type: job.type,
      };

      // Add duration for completed jobs
      if (event === QUEUE_EVENTS.JOB_COMPLETED) {
        eventData.duration = calculateJobDuration(job);
        eventData.attempts = job.attempts;
      }

      // Add error for failed jobs
      if (event === QUEUE_EVENTS.JOB_FAILED || event === QUEUE_EVENTS.JOB_TIMEOUT) {
        eventData.error = job.error;
        eventData.attempts = job.attempts;
      }

      // Add progress for progress events
      if (event === QUEUE_EVENTS.JOB_PROGRESS) {
        eventData.progress = job.progress;
      }

      if (onEvent) {
        onEvent(event, job, eventData);
      }
    };

    emitter.on(event, handler);
    listeners.push({ event, handler });

    return handler;
  };

  // Setup all standard event listeners
  Object.values(QUEUE_EVENTS).forEach(event => {
    createListener(event);
  });

  // Return cleanup function
  return () => {
    listeners.forEach(({ event, handler }) => {
      emitter.removeListener(event, handler);
    });
  };
}

