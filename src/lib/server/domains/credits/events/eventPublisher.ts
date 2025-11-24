/**
 * Domain Event Publisher
 * 
 * Publishes domain events to the event bus and event store.
 * Follows the event sourcing pattern.
 */

import { PoolClient } from 'pg';
import { domainEvents, DomainEventType } from '../../../shared/events/event-emitter';
import type { DomainEvent, CreditDomainEvent } from './domainEvents';
import { creditLogger } from '../utils/logger';

/**
 * Event publisher for credit domain events
 */
export class CreditEventPublisher {
  /**
   * Publish a domain event
   * Publishes to both the event bus (for immediate handlers) and event store (for persistence)
   */
  static async publish(
    event: CreditDomainEvent,
    client?: PoolClient
  ): Promise<void> {
    // Publish to event bus for immediate processing
    this.publishToEventBus(event);

    // Store in event store if client provided (within transaction)
    if (client) {
      await this.storeEvent(event, client);
    }

    // Log event
    creditLogger.info(`Domain event published: ${event.eventType}`, {
      eventId: event.eventId,
      aggregateId: event.aggregateId,
      eventType: event.eventType,
    });
  }

  /**
   * Publish multiple events atomically
   */
  static async publishAll(
    events: CreditDomainEvent[],
    client: PoolClient
  ): Promise<void> {
    for (const event of events) {
      await this.publish(event, client);
    }
  }

  /**
   * Publish to event bus (immediate processing)
   */
  private static publishToEventBus(event: CreditDomainEvent): void {
    // Map credit domain events to shared event types
    const eventType = this.mapToSharedEventType(event.eventType);
    
    if (eventType) {
      domainEvents.emit(eventType, {
        type: eventType,
        payload: event.payload,
        metadata: event.metadata,
        timestamp: event.occurredAt,
      });
    }
  }

  /**
   * Store event in event store (for event sourcing)
   */
  private static async storeEvent(
    event: CreditDomainEvent,
    client: PoolClient
  ): Promise<void> {
    try {
      await client.query(
        `
          INSERT INTO credit_domain_events (
            event_id, aggregate_id, event_type, event_data,
            occurred_at, metadata
          ) VALUES ($1, $2, $3, $4, $5, $6)
        `,
        [
          event.eventId,
          event.aggregateId,
          event.eventType,
          JSON.stringify(event.payload),
          event.occurredAt,
          event.metadata ? JSON.stringify(event.metadata) : null,
        ]
      );
    } catch (error: any) {
      // If event store table doesn't exist, log warning but don't fail
      if (error.code === '42P01') {
        creditLogger.warn('Event store table does not exist. Skipping event storage.', {
          eventType: event.eventType,
        });
      } else {
        creditLogger.error('Failed to store domain event', error, {
          eventId: event.eventId,
          eventType: event.eventType,
        });
        // Don't throw - event bus publication succeeded
      }
    }
  }

  /**
   * Map credit domain event types to shared event types
   */
  private static mapToSharedEventType(
    eventType: string
  ): DomainEventType | null {
    const mapping: Record<string, DomainEventType> = {
      BalanceAdjusted: DomainEventType.CREDITS_CLAIMED, // Reuse existing
      DailyClaimProcessed: DomainEventType.CREDITS_CLAIMED,
      PurchaseProcessed: DomainEventType.LISTING_PURCHASED,
      WalletCreated: DomainEventType.USER_CREATED, // Approximate
    };

    return mapping[eventType] || null;
  }
}

