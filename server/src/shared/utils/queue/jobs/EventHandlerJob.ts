/**
 * Event Handler Job
 * Job processor for asynchronous domain event handling
 */

import { Job, QueueProcessor } from '../types';
import logger from '../../logger';

export interface EventHandlerJobData {
  eventType: string;
  event: any;
  handlerId?: string;
}

export class EventHandlerJobProcessor implements QueueProcessor<EventHandlerJobData> {
  async process(job: Job<EventHandlerJobData>): Promise<void> {
    const { eventType, event, handlerId } = job.data;

    logger.info('Processing event handler job', {
      jobId: job.id,
      eventType,
      handlerId,
    });

    try {
      // Import event handler registry dynamically to avoid circular dependencies
      const { eventHandlerRegistry } = await import('../../../events/event-handlers');
      const { DomainEventType } = await import('../../../events/event-emitter');
      
      // Get handlers for this event type
      const eventTypeEnum = eventType as keyof typeof DomainEventType;
      const handlers = eventHandlerRegistry.getHandlers(eventTypeEnum as any);
      
      if (handlers.length === 0) {
        logger.debug('No handlers registered for event type', { eventType, jobId: job.id });
        return;
      }

      // If handlerId is specified, execute only that handler
      // Otherwise, execute all handlers
      const handlersToExecute = handlerId
        ? handlers.filter((h: any) => h.handler.name === handlerId || h.handler.toString().includes(handlerId))
        : handlers;

      for (const handlerConfig of handlersToExecute) {
        try {
          await handlerConfig.handler(event);
          logger.debug('Event handler executed successfully', {
            jobId: job.id,
            eventType,
            handlerId: handlerConfig.handler.name,
          });
        } catch (error) {
          logger.error('Event handler execution failed', {
            jobId: job.id,
            eventType,
            handlerId: handlerConfig.handler.name,
            error: error instanceof Error ? error.message : String(error),
          });
          // Continue with other handlers even if one fails
        }
      }

      logger.info('Event handler job completed', {
        jobId: job.id,
        eventType,
        handlersExecuted: handlersToExecute.length,
        duration: job.startedAt
          ? Date.now() - job.startedAt.getTime()
          : undefined,
      });
    } catch (error) {
      logger.error('Event handler job failed', {
        jobId: job.id,
        eventType,
        attempt: job.attempts,
        maxAttempts: job.maxAttempts,
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });

      throw error; // Re-throw to trigger retry logic
    }
  }

  /**
   * Handle job timeout
   */
  async onTimeout(job: Job<EventHandlerJobData>): Promise<void> {
    logger.error('Event handler job timed out', {
      jobId: job.id,
      eventType: job.data.eventType,
      timeout: job.timeout,
    });
  }

  /**
   * Progress callback
   */
  onProgress?(job: Job<EventHandlerJobData>, progress: number): void {
    logger.debug('Event handler progress', {
      jobId: job.id,
      eventType: job.data.eventType,
      progress,
    });
  }
}

