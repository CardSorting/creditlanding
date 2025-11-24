import { EventEmitter } from 'events';
import logger from '../utils/logger';

/**
 * Domain Event Emitter
 * Provides a centralized event system for domain events
 */
class DomainEventEmitter extends EventEmitter {
  /**
   * Emit a domain event with logging
   */
  emit(event: string, ...args: unknown[]): boolean {
    logger.debug('Domain event emitted', { event, argsCount: args.length });
    return super.emit(event, ...args);
  }

  /**
   * Subscribe to a domain event
   */
  on(event: string, listener: (...args: unknown[]) => void): this {
    logger.debug('Domain event listener registered', { event });
    return super.on(event, listener);
  }

  /**
   * Subscribe to a domain event (one-time)
   */
  once(event: string, listener: (...args: unknown[]) => void): this {
    logger.debug('Domain event listener registered (once)', { event });
    return super.once(event, listener);
  }
}

export const domainEvents = new DomainEventEmitter();

/**
 * Domain Event Types
 */
export enum DomainEventType {
  // Marketplace events
  LISTING_CREATED = 'marketplace.listing.created',
  LISTING_PURCHASED = 'marketplace.listing.purchased',
  LISTING_UPDATED = 'marketplace.listing.updated',
  CREDITS_CLAIMED = 'marketplace.credits.claimed',
  
  // Design events
  DESIGN_CREATED = 'designs.design.created',
  DESIGN_UPDATED = 'designs.design.updated',
  DESIGN_DELETED = 'designs.design.deleted',
  
  // User events
  USER_CREATED = 'users.user.created',
  USER_UPDATED = 'users.user.updated',
  
  // Order events
  ORDER_CREATED = 'orders.order.created',
  ORDER_UPDATED = 'orders.order.updated',
  ORDER_STATUS_CHANGED = 'orders.order.status_changed',
  ORDER_CANCELLED = 'orders.order.cancelled',
  ORDER_SHIPPED = 'orders.order.shipped',
  ORDER_DELIVERED = 'orders.order.delivered',
  CHECKOUT_SESSION_CREATED = 'orders.checkout.session_created',
  CHECKOUT_SESSION_UPDATED = 'orders.checkout.session_updated',
}

/**
 * Base Domain Event interface
 */
export interface DomainEvent<T = unknown> {
  type: DomainEventType;
  payload: T;
  timestamp: Date;
  userId?: string;
}

/**
 * Create a domain event
 */
export function createDomainEvent<T>(
  type: DomainEventType,
  payload: T,
  userId?: string
): DomainEvent<T> {
  return {
    type,
    payload,
    timestamp: new Date(),
    userId,
  };
}

/**
 * Emit a domain event
 */
export function emitDomainEvent<T>(
  type: DomainEventType,
  payload: T,
  userId?: string
): void {
  const event = createDomainEvent(type, payload, userId);
  domainEvents.emit(type, event);
}

