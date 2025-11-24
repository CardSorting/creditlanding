import { domainEvents, DomainEventType, DomainEvent } from './event-emitter';
import logger from '../utils/logger';

// Re-export DomainEventType for convenience (as value since it's an enum)
export { DomainEventType } from './event-emitter';
export type { DomainEvent } from './event-emitter';

/**
 * Event handler function type
 */
export type EventHandler<T = unknown> = (event: DomainEvent<T>) => Promise<void> | void;

/**
 * Event handler configuration
 */
export interface HandlerConfig {
  handler: EventHandler;
  retries?: number;
  retryDelay?: number; // milliseconds
  priority?: number; // Higher priority = executed first
  async?: boolean; // Run asynchronously
}

/**
 * Event handler registry
 */
class EventHandlerRegistry {
  private handlers = new Map<DomainEventType, HandlerConfig[]>();
  private eventQueue: Array<{ event: DomainEvent; config: HandlerConfig }> = [];
  private processing = false;

  /**
   * Register an event handler
   */
  register(eventType: DomainEventType, config: HandlerConfig): void {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, []);
    }
    
    this.handlers.get(eventType)!.push(config);
    
    // Sort by priority
    this.handlers.get(eventType)!.sort((a, b) => (b.priority || 0) - (a.priority || 0));
    
    logger.debug('Event handler registered', { eventType, async: config.async });
  }

  /**
   * Handle an event
   */
  async handle(event: DomainEvent): Promise<void> {
    const handlers = this.handlers.get(event.type) || [];
    
    if (handlers.length === 0) {
      return;
    }

    // Execute handlers
    for (const config of handlers) {
      if (config.async) {
        // Queue for async processing using the queue system
        try {
          const { QueueManager } = await import('../utils/queue');
          const queue = QueueManager.getQueue<import('../utils/queue/jobs/EventHandlerJob').EventHandlerJobData>('event-handlers');
          
          await queue.add('event-handler', {
            eventType: event.type,
            event,
            handlerId: config.handler.name,
          }, {
            maxAttempts: config.retries || 3,
            retryDelay: config.retryDelay || 1000,
            retryBackoff: true,
            defaultTimeout: 30000, // 30 seconds timeout
            priority: config.priority || 1,
            tags: ['event-handler', event.type, config.handler.name || 'anonymous'],
          });

          logger.debug('Event handler queued', {
            eventType: event.type,
            handlerId: config.handler.name,
          });
        } catch (error) {
          logger.error('Failed to queue event handler', {
            eventType: event.type,
            error: error instanceof Error ? error.message : String(error),
          });
          // Fallback to simple async queue if queue system fails
          this.eventQueue.push({ event, config });
          this.processQueue();
        }
      } else {
        // Execute synchronously
        await this.executeHandler(event, config);
      }
    }
  }

  /**
   * Execute a handler with retry logic
   */
  private async executeHandler(event: DomainEvent, config: HandlerConfig): Promise<void> {
    const retries = config.retries || 0;
    const retryDelay = config.retryDelay || 1000;
    
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        await config.handler(event);
        return;
      } catch (error) {
        if (attempt === retries) {
          logger.error('Event handler failed after retries', {
            eventType: event.type,
            attempts: attempt + 1,
            error,
          });
          throw error;
        }
        
        logger.warn('Event handler failed, retrying', {
          eventType: event.type,
          attempt: attempt + 1,
          error,
        });
        
        await this.delay(retryDelay * (attempt + 1)); // Exponential backoff
      }
    }
  }

  /**
   * Process event queue asynchronously
   */
  private async processQueue(): Promise<void> {
    if (this.processing || this.eventQueue.length === 0) {
      return;
    }

    this.processing = true;

    while (this.eventQueue.length > 0) {
      const item = this.eventQueue.shift();
      if (item) {
        try {
          await this.executeHandler(item.event, item.config);
        } catch (error) {
          logger.error('Async event handler failed', {
            eventType: item.event.type,
            error,
          });
        }
      }
    }

    this.processing = false;
  }

  /**
   * Delay utility
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get registered handlers for an event type
   */
  getHandlers(eventType: DomainEventType): HandlerConfig[] {
    return this.handlers.get(eventType) || [];
  }
}

// Singleton instance
export const eventHandlerRegistry = new EventHandlerRegistry();

// Setup event listeners
for (const eventType of Object.values(DomainEventType)) {
  domainEvents.on(eventType, (...args: unknown[]) => {
    const event = args[0] as DomainEvent;
    eventHandlerRegistry.handle(event).catch((error) => {
      logger.error('Error handling event', { eventType, error });
    });
  });
}

/**
 * Register an event handler
 */
export function registerEventHandler(
  eventType: DomainEventType,
  handler: EventHandler,
  options?: Partial<HandlerConfig>
): void {
  eventHandlerRegistry.register(eventType, {
    handler,
    ...options,
  });
}

