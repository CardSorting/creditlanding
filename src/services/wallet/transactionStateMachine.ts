/**
 * Transaction State Machine
 * 
 * Industry-standard state machine for transaction lifecycle management.
 * Provides clear state transitions and validation for transaction operations.
 * 
 * Industry Best Practices:
 * - State machine pattern
 * - Clear state transitions
 * - Type-safe state management
 * - Validation at each transition
 * - Single source of truth for transaction states
 */

import { WalletErrorFactory } from './errors';
import type { TransactionRequest, TransactionResult } from './transactionService';

// ============================================
// Transaction States
// ============================================

/**
 * Transaction state enumeration
 */
export enum TransactionState {
  IDLE = 'idle',
  VALIDATING = 'validating',
  PROCESSING = 'processing',
  COMPLETING = 'completing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  ROLLING_BACK = 'rolling_back',
  ROLLED_BACK = 'rolled_back',
  CANCELLED = 'cancelled',
}

/**
 * Transaction state transition map
 * Defines valid state transitions
 */
const VALID_TRANSITIONS: Record<TransactionState, TransactionState[]> = {
  [TransactionState.IDLE]: [
    TransactionState.VALIDATING,
    TransactionState.CANCELLED,
  ],
  [TransactionState.VALIDATING]: [
    TransactionState.PROCESSING,
    TransactionState.FAILED,
    TransactionState.CANCELLED,
  ],
  [TransactionState.PROCESSING]: [
    TransactionState.COMPLETING,
    TransactionState.FAILED,
    TransactionState.ROLLING_BACK,
    TransactionState.CANCELLED,
  ],
  [TransactionState.COMPLETING]: [
    TransactionState.COMPLETED,
    TransactionState.FAILED,
    TransactionState.ROLLING_BACK,
  ],
  [TransactionState.COMPLETED]: [],
  [TransactionState.FAILED]: [
    TransactionState.ROLLING_BACK,
    TransactionState.IDLE,
  ],
  [TransactionState.ROLLING_BACK]: [
    TransactionState.ROLLED_BACK,
    TransactionState.FAILED,
  ],
  [TransactionState.ROLLED_BACK]: [
    TransactionState.IDLE,
  ],
  [TransactionState.CANCELLED]: [
    TransactionState.IDLE,
  ],
};

// ============================================
// Transaction State Machine
// ============================================

/**
 * Transaction state machine context
 */
export interface TransactionStateContext {
  state: TransactionState;
  request: TransactionRequest | null;
  result: TransactionResult | null;
  error: Error | null;
  metadata: Record<string, unknown>;
  timestamp: Date;
  history: Array<{
    state: TransactionState;
    timestamp: Date;
    metadata?: Record<string, unknown>;
  }>;
}

/**
 * Transaction State Machine
 * 
 * Manages transaction lifecycle with clear state transitions and validation.
 */
export class TransactionStateMachine {
  private context: TransactionStateContext;

  constructor() {
    this.context = this.createInitialContext();
  }

  /**
   * Create initial context
   */
  private createInitialContext(): TransactionStateContext {
    return {
      state: TransactionState.IDLE,
      request: null,
      result: null,
      error: null,
      metadata: {},
      timestamp: new Date(),
      history: [{
        state: TransactionState.IDLE,
        timestamp: new Date(),
      }],
    };
  }

  /**
   * Transition to a new state
   */
  transition(
    newState: TransactionState,
    metadata?: Record<string, unknown>
  ): void {
    const currentState = this.context.state;

    // Validate transition
    if (!this.isValidTransition(currentState, newState)) {
      throw WalletErrorFactory.createTransactionValidationError(
        `Invalid state transition from ${currentState} to ${newState}`,
        {
          currentState,
          newState,
          validTransitions: VALID_TRANSITIONS[currentState],
        }
      );
    }

    // Update context
    this.context.state = newState;
    this.context.timestamp = new Date();
    this.context.metadata = {
      ...this.context.metadata,
      ...metadata,
    };

    // Add to history
    this.context.history.push({
      state: newState,
      timestamp: new Date(),
      metadata,
    });
  }

  /**
   * Check if transition is valid
   */
  private isValidTransition(
    from: TransactionState,
    to: TransactionState
  ): boolean {
    return VALID_TRANSITIONS[from]?.includes(to) ?? false;
  }

  /**
   * Start transaction
   */
  start(request: TransactionRequest): void {
    this.transition(TransactionState.VALIDATING, { request });
    this.context.request = request;
  }

  /**
   * Mark validation complete
   */
  validationComplete(): void {
    this.transition(TransactionState.PROCESSING);
  }

  /**
   * Mark processing complete
   */
  processingComplete(): void {
    this.transition(TransactionState.COMPLETING);
  }

  /**
   * Mark transaction completed
   */
  complete(result: TransactionResult): void {
    this.transition(TransactionState.COMPLETED, { result });
    this.context.result = result;
  }

  /**
   * Mark transaction failed
   */
  fail(error: Error): void {
    this.transition(TransactionState.FAILED, { error: error.message });
    this.context.error = error;
  }

  /**
   * Start rollback
   */
  startRollback(): void {
    this.transition(TransactionState.ROLLING_BACK);
  }

  /**
   * Mark rollback complete
   */
  rollbackComplete(): void {
    this.transition(TransactionState.ROLLED_BACK);
  }

  /**
   * Cancel transaction
   */
  cancel(): void {
    this.transition(TransactionState.CANCELLED);
  }

  /**
   * Reset state machine
   */
  reset(): void {
    this.context = this.createInitialContext();
  }

  /**
   * Get current state
   */
  getState(): TransactionState {
    return this.context.state;
  }

  /**
   * Get context
   */
  getContext(): Readonly<TransactionStateContext> {
    return { ...this.context };
  }

  /**
   * Check if transaction is in terminal state
   */
  isTerminal(): boolean {
    return [
      TransactionState.COMPLETED,
      TransactionState.FAILED,
      TransactionState.ROLLED_BACK,
      TransactionState.CANCELLED,
    ].includes(this.context.state);
  }

  /**
   * Check if transaction is active
   */
  isActive(): boolean {
    return !this.isTerminal() && this.context.state !== TransactionState.IDLE;
  }

  /**
   * Check if transaction can be cancelled
   */
  canCancel(): boolean {
    return [
      TransactionState.IDLE,
      TransactionState.VALIDATING,
      TransactionState.PROCESSING,
    ].includes(this.context.state);
  }
}

// ============================================
// State Machine Factory
// ============================================

/**
 * Create a new transaction state machine
 */
export function createTransactionStateMachine(): TransactionStateMachine {
  return new TransactionStateMachine();
}

