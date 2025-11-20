import { DomainEvent, DomainEventType, domainEvents } from './event-emitter';
import logger from '../utils/logger';

/**
 * Event persistence interface
 */
export interface IEventStore {
  save(event: DomainEvent): Promise<void>;
  findByType(eventType: DomainEventType, limit?: number): Promise<DomainEvent[]>;
  findByUserId(userId: string, limit?: number): Promise<DomainEvent[]>;
  findRecent(limit?: number): Promise<DomainEvent[]>;
}

/**
 * In-memory event store (for development)
 * In production, this should be replaced with a database-backed implementation
 */
export class MemoryEventStore implements IEventStore {
  private events: DomainEvent[] = [];
  private maxEvents = 10000; // Maximum events to store

  async save(event: DomainEvent): Promise<void> {
    this.events.push(event);
    
    // Keep only recent events
    if (this.events.length > this.maxEvents) {
      this.events = this.events.slice(-this.maxEvents);
    }
    
    logger.debug('Event persisted', { 
      type: event.type, 
      timestamp: event.timestamp 
    });
  }

  async findByType(eventType: DomainEventType, limit = 100): Promise<DomainEvent[]> {
    return this.events
      .filter(e => e.type === eventType)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  async findByUserId(userId: string, limit = 100): Promise<DomainEvent[]> {
    return this.events
      .filter(e => e.userId === userId)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  async findRecent(limit = 100): Promise<DomainEvent[]> {
    return this.events
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  /**
   * Get event statistics
   */
  getStats(): {
    total: number;
    byType: Record<string, number>;
    byUser: Record<string, number>;
  } {
    const byType: Record<string, number> = {};
    const byUser: Record<string, number> = {};

    for (const event of this.events) {
      byType[event.type] = (byType[event.type] || 0) + 1;
      if (event.userId) {
        byUser[event.userId] = (byUser[event.userId] || 0) + 1;
      }
    }

    return {
      total: this.events.length,
      byType,
      byUser,
    };
  }
}

// Singleton instance
export const eventStore = new MemoryEventStore();

/**
 * Persist events automatically
 * Listen to all domain events
 */
for (const eventType of Object.values(DomainEventType)) {
  domainEvents.on(eventType, (...args: unknown[]) => {
    const event = args[0] as DomainEvent;
    eventStore.save(event).catch((error) => {
      logger.error('Failed to persist event', { error });
    });
  });
}

