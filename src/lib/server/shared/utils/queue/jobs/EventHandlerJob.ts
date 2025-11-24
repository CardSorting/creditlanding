/**
 * Event Handler Job
 * Job processor for asynchronous domain event handling
 */

import { JobExecutionContext } from './BaseJobProcessor';
import { BaseJobProcessor } from './BaseJobProcessor';
import { executeWithErrorHandling } from './utils/JobProcessorHelpers';
import { ServiceNames } from './services/ServiceLocator';
import logger from '../../../../utils/logger';

export interface EventHandlerJobData {
  eventType: string;
  event: any;
  handlerId?: string;
}

export class EventHandlerJobProcessor extends BaseJobProcessor<EventHandlerJobData> {
  protected getJobName(): string {
    return 'event handler';
  }

  protected getJobMetadata(job: any): Record<string, any> {
    return {
      eventType: job.data.eventType,
      handlerId: job.data.handlerId,
    };
  }

  protected getResultMetadata(context: JobExecutionContext<EventHandlerJobData>): Record<string, any> {
    return {
      eventType: context.job.data.eventType,
      handlersExecuted: (context as any).handlersExecuted || 0,
    };
  }

  protected async executeJob(context: JobExecutionContext<EventHandlerJobData>): Promise<void> {
    const { job } = context;
    const { eventType, event, handlerId } = job.data;

    // Get event handler registry and domain event types from service locator
    const eventHandlerRegistry = this.getService<{ getHandlers: (type: any) => Array<{ handler: (event: any) => Promise<void> | void }> }>(ServiceNames.EVENT_HANDLER_REGISTRY);
    const DomainEventType = this.getService<Record<string, string>>(ServiceNames.DOMAIN_EVENT_TYPE);
    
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

    let executedCount = 0;
    for (const handlerConfig of handlersToExecute) {
      await executeWithErrorHandling(
        async () => {
          await handlerConfig.handler(event);
        },
        job.id,
        `event handler: ${handlerConfig.handler.name}`,
        { throwOnError: false } // Continue with other handlers even if one fails
      ).then(() => executedCount++);
    }

    // Store result in context for logging
    (context as any).handlersExecuted = executedCount;
  }
}

