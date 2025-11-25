/**
 * Credit Domain Events
 * 
 * Domain events for the credits domain following DDD patterns.
 * These events represent important business occurrences that other
 * parts of the system might be interested in.
 */

import { v4 as uuidv4 } from 'uuid';

/**
 * Base domain event interface
 */
export interface DomainEvent {
  eventId: string;
  aggregateId: string;
  eventType: string;
  occurredAt: Date;
  payload: Record<string, any>;
  metadata?: {
    userId?: string;
    transactionId?: string;
    traceId?: string;
    spanId?: string;
  };
}

/**
 * Balance Adjusted Event
 * Fired when a wallet balance is adjusted
 */
export class BalanceAdjustedEvent implements DomainEvent {
  eventId: string;
  eventType = 'BalanceAdjusted';
  occurredAt: Date;
  payload: {
    userId: string;
    delta: number;
    previousBalance: number;
    newBalance: number;
    transactionId?: string;
    operationType: string;
  };
  metadata?: DomainEvent['metadata'];

  constructor(
    public aggregateId: string,
    userId: string,
    delta: number,
    previousBalance: number,
    newBalance: number,
    operationType: string,
    transactionId?: string,
    metadata?: DomainEvent['metadata']
  ) {
    this.eventId = uuidv4();
    this.occurredAt = new Date();
    this.payload = {
      userId,
      delta,
      previousBalance,
      newBalance,
      transactionId,
      operationType,
    };
    this.metadata = metadata;
  }
}

/**
 * Daily Claim Processed Event
 * Fired when a user successfully claims daily credits
 */
export class DailyClaimProcessedEvent implements DomainEvent {
  eventId: string;
  eventType = 'DailyClaimProcessed';
  occurredAt: Date;
  payload: {
    userId: string;
    amount: number;
    newBalance: number;
    weeklyTotal: number;
    transactionId: string;
  };
  metadata?: DomainEvent['metadata'];

  constructor(
    public aggregateId: string,
    userId: string,
    amount: number,
    newBalance: number,
    weeklyTotal: number,
    transactionId: string,
    metadata?: DomainEvent['metadata']
  ) {
    this.eventId = uuidv4();
    this.occurredAt = new Date();
    this.payload = {
      userId,
      amount,
      newBalance,
      weeklyTotal,
      transactionId,
    };
    this.metadata = metadata;
  }
}

/**
 * Purchase Processed Event
 * Fired when a purchase transaction is completed
 */
export class PurchaseProcessedEvent implements DomainEvent {
  eventId: string;
  eventType = 'PurchaseProcessed';
  occurredAt: Date;
  payload: {
    buyerId: string;
    sellerId: string;
    amount: number;
    listingId?: string;
    buyerTransactionId: string;
    sellerTransactionId: string;
    buyerNewBalance: number;
    sellerNewBalance: number;
  };
  metadata?: DomainEvent['metadata'];

  constructor(
    public aggregateId: string,
    buyerId: string,
    sellerId: string,
    amount: number,
    buyerTransactionId: string,
    sellerTransactionId: string,
    buyerNewBalance: number,
    sellerNewBalance: number,
    listingId?: string,
    metadata?: DomainEvent['metadata']
  ) {
    this.eventId = uuidv4();
    this.occurredAt = new Date();
    this.payload = {
      buyerId,
      sellerId,
      amount,
      listingId,
      buyerTransactionId,
      sellerTransactionId,
      buyerNewBalance,
      sellerNewBalance,
    };
    this.metadata = metadata;
  }
}

/**
 * Wallet Created Event
 * Fired when a wallet is created for a user
 */
export class WalletCreatedEvent implements DomainEvent {
  eventId: string;
  eventType = 'WalletCreated';
  occurredAt: Date;
  payload: {
    userId: string;
    initialBalance: number;
  };
  metadata?: DomainEvent['metadata'];

  constructor(
    public aggregateId: string,
    userId: string,
    initialBalance: number,
    metadata?: DomainEvent['metadata']
  ) {
    this.eventId = uuidv4();
    this.occurredAt = new Date();
    this.payload = {
      userId,
      initialBalance,
    };
    this.metadata = metadata;
  }
}

/**
 * Insufficient Credits Error Event
 * Fired when an operation fails due to insufficient credits
 */
export class InsufficientCreditsErrorEvent implements DomainEvent {
  eventId: string;
  eventType = 'InsufficientCreditsError';
  occurredAt: Date;
  payload: {
    userId: string;
    currentBalance: number;
    requiredAmount: number;
    operationType: string;
  };
  metadata?: DomainEvent['metadata'];

  constructor(
    public aggregateId: string,
    userId: string,
    currentBalance: number,
    requiredAmount: number,
    operationType: string,
    metadata?: DomainEvent['metadata']
  ) {
    this.eventId = uuidv4();
    this.occurredAt = new Date();
    this.payload = {
      userId,
      currentBalance,
      requiredAmount,
      operationType,
    };
    this.metadata = metadata;
  }
}

/**
 * Weekly Cap Reached Event
 * Fired when a user reaches their weekly claim cap
 */
export class WeeklyCapReachedEvent implements DomainEvent {
  eventId: string;
  eventType = 'WeeklyCapReached';
  occurredAt: Date;
  payload: {
    userId: string;
    weeklyTotal: number;
    cap: number;
  };
  metadata?: DomainEvent['metadata'];

  constructor(
    public aggregateId: string,
    userId: string,
    weeklyTotal: number,
    cap: number,
    metadata?: DomainEvent['metadata']
  ) {
    this.eventId = uuidv4();
    this.occurredAt = new Date();
    this.payload = {
      userId,
      weeklyTotal,
      cap,
    };
    this.metadata = metadata;
  }
}

/**
 * Type guard to check if an object is a domain event
 */
export function isDomainEvent(obj: any): obj is DomainEvent {
  return (
    obj &&
    typeof obj.eventId === 'string' &&
    typeof obj.aggregateId === 'string' &&
    typeof obj.eventType === 'string' &&
    obj.occurredAt instanceof Date &&
    typeof obj.payload === 'object'
  );
}

/**
 * All credit domain event types
 */
export type CreditDomainEvent =
  | BalanceAdjustedEvent
  | DailyClaimProcessedEvent
  | PurchaseProcessedEvent
  | WalletCreatedEvent
  | InsufficientCreditsErrorEvent
  | WeeklyCapReachedEvent;

