/**
 * Credit Wallet Aggregate Root
 * 
 * Domain-Driven Design aggregate root for credit wallet operations.
 * Enforces business invariants and generates domain events.
 */

import type { CreditWallet } from '../types';
import type { DomainEvent, BalanceAdjustedEvent, WalletCreatedEvent } from '../events/domainEvents';
import { CreditEventPublisher } from '../events/eventPublisher';
import { BadRequestError } from '../../../shared/errors';
import { CREDIT_CLAIM } from '../constants';

/**
 * Credit Wallet Aggregate Root
 * 
 * This is the aggregate root for the credit wallet domain.
 * All operations that modify wallet state must go through this aggregate.
 */
export class CreditWalletAggregate {
  private uncommittedEvents: DomainEvent[] = [];
  private version: number = 0;

  constructor(
    private wallet: CreditWallet,
    private initialVersion: number = 0
  ) {
    this.version = initialVersion;
  }

  /**
   * Get the wallet entity
   */
  getWallet(): CreditWallet {
    return { ...this.wallet };
  }

  /**
   * Get current balance
   */
  getBalance(): number {
    return this.wallet.balance;
  }

  /**
   * Get aggregate ID (user ID)
   */
  getAggregateId(): string {
    return this.wallet.user_id;
  }

  /**
   * Get current version (for optimistic locking)
   */
  getVersion(): number {
    return this.version;
  }

  /**
   * Get uncommitted events
   */
  getUncommittedEvents(): DomainEvent[] {
    return [...this.uncommittedEvents];
  }

  /**
   * Mark events as committed
   */
  markEventsAsCommitted(): void {
    this.uncommittedEvents = [];
    this.version++;
  }

  /**
   * Adjust balance (core business operation)
   * Enforces invariants and generates domain events
   */
  adjustBalance(
    delta: number,
    operationType: string,
    transactionId?: string,
    metadata?: DomainEvent['metadata']
  ): void {
    // Enforce invariant: balance cannot go negative
    const newBalance = this.wallet.balance + delta;
    
    if (newBalance < 0) {
      throw new BadRequestError(
        `Insufficient credits. Current balance: ${this.wallet.balance}, Required: ${Math.abs(delta)}`
      );
    }

    // Enforce invariant: delta must be non-zero
    if (delta === 0) {
      throw new BadRequestError('Balance adjustment delta cannot be zero');
    }

    // Enforce invariant: balance must be valid number
    if (!Number.isFinite(newBalance) || !Number.isInteger(newBalance)) {
      throw new BadRequestError('Invalid balance calculation result');
    }

    // Record previous balance for event
    const previousBalance = this.wallet.balance;

    // Update balance
    this.wallet.balance = newBalance;
    this.wallet.updated_at = new Date();

    // Generate domain event
    const event = new BalanceAdjustedEvent(
      this.getAggregateId(),
      this.wallet.user_id,
      delta,
      previousBalance,
      newBalance,
      operationType,
      transactionId,
      metadata
    );

    this.uncommittedEvents.push(event);
  }

  /**
   * Create wallet (factory method)
   */
  static create(
    userId: string,
    initialBalance: number = CREDIT_CLAIM.DEFAULT_STARTING_BALANCE,
    metadata?: DomainEvent['metadata']
  ): CreditWalletAggregate {
    // Enforce invariant: initial balance must be non-negative
    if (initialBalance < 0) {
      throw new BadRequestError('Initial balance cannot be negative');
    }

    const wallet: CreditWallet = {
      user_id: userId,
      balance: initialBalance,
      created_at: new Date(),
      updated_at: new Date(),
    };

    const aggregate = new CreditWalletAggregate(wallet, 0);

    // Generate domain event
    const event = new WalletCreatedEvent(
      userId,
      userId,
      initialBalance,
      metadata
    );

    aggregate.uncommittedEvents.push(event);

    return aggregate;
  }

  /**
   * Rehydrate aggregate from events (event sourcing)
   */
  static rehydrate(
    wallet: CreditWallet,
    events: DomainEvent[],
    version: number
  ): CreditWalletAggregate {
    const aggregate = new CreditWalletAggregate(wallet, version);

    // Apply events to rebuild state
    for (const event of events) {
      aggregate.applyEvent(event);
    }

    return aggregate;
  }

  /**
   * Apply a domain event to rebuild state (event sourcing)
   */
  private applyEvent(event: DomainEvent): void {
    switch (event.eventType) {
      case 'BalanceAdjusted': {
        const balanceEvent = event as BalanceAdjustedEvent;
        this.wallet.balance = balanceEvent.payload.newBalance;
        this.wallet.updated_at = event.occurredAt;
        break;
      }

      case 'WalletCreated': {
        const createEvent = event as WalletCreatedEvent;
        this.wallet.balance = createEvent.payload.initialBalance;
        this.wallet.created_at = event.occurredAt;
        this.wallet.updated_at = event.occurredAt;
        break;
      }

      default:
        // Unknown event type - log but don't fail
        console.warn(`Unknown event type: ${event.eventType}`);
    }

    this.version++;
  }

  /**
   * Check if user has sufficient credits
   */
  hasSufficientCredits(requiredAmount: number): boolean {
    return this.wallet.balance >= requiredAmount;
  }

  /**
   * Get credit shortfall (if insufficient)
   */
  getCreditShortfall(requiredAmount: number): number {
    return Math.max(0, requiredAmount - this.wallet.balance);
  }
}
