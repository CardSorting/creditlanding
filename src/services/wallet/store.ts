/**
 * Wallet Store - Centralized State Management
 * 
 * Single source of truth for wallet state across the application.
 * Implements a centralized store pattern with immutable updates.
 * 
 * Industry Best Practices:
 * - Single source of truth
 * - Immutable state updates
 * - Type-safe state management
 * - Subscriber pattern for reactivity
 * - Clear state transitions
 * - Centralized action dispatchers
 */

import { WalletError } from './errors';
import type { 
  WalletSummary, 
  WalletStatus, 
  WalletOperation,
  ClaimEligibility,
  WalletStats,
  CreditTransaction,
} from './types';
import { calculateClaimEligibility, calculateWalletStats } from './walletService';

// ============================================
// Store State Interface
// ============================================

export interface WalletStoreState {
  // Core data
  wallet: WalletSummary | null;
  
  // Status
  status: WalletStatus;
  error: WalletError | null;
  
  // Operation tracking
  lastOperation: WalletOperation | null;
  lastUpdated: Date | null;
  
  // Transaction state (enhanced)
  transactionState: {
    isProcessing: boolean;
    currentTransaction: CreditTransaction | null;
    transactionHistory: CreditTransaction[];
    pendingTransactions: Array<{
      id: string;
      operation: string;
      amount: number;
      timestamp: Date;
    }>;
  };
  
  // Computed values (cached)
  claimEligibility: ClaimEligibility;
  stats: WalletStats | null;
}

// ============================================
// Store Actions
// ============================================

export interface WalletStoreActions {
  // State setters
  setWallet: (wallet: WalletSummary | null) => void;
  setStatus: (status: WalletStatus) => void;
  setError: (error: WalletError | null) => void;
  setLastOperation: (operation: WalletOperation | null) => void;
  setLastUpdated: (date: Date | null) => void;
  
  // Transaction state setters (enhanced)
  setTransactionProcessing: (isProcessing: boolean) => void;
  setCurrentTransaction: (transaction: CreditTransaction | null) => void;
  addTransactionToHistory: (transaction: CreditTransaction) => void;
  addPendingTransaction: (transaction: {
    id: string;
    operation: string;
    amount: number;
    timestamp: Date;
  }) => void;
  removePendingTransaction: (id: string) => void;
  clearTransactionState: () => void;
  
  // Computed value updaters
  updateComputedValues: (wallet: WalletSummary | null) => void;
  
  // Combined actions
  reset: () => void;
  setLoading: (operation: WalletOperation) => void;
  setSuccess: (wallet: WalletSummary | null) => void;
  setFailure: (error: WalletError, operation: WalletOperation | null) => void;
}

// ============================================
// Store Type
// ============================================

export type WalletStore = WalletStoreState & WalletStoreActions;

// ============================================
// Store Subscriber
// ============================================

export type WalletStoreSubscriber = (state: WalletStoreState) => void;

// ============================================
// Store Middleware
// ============================================

export interface StoreMiddlewareContext {
  action: string;
  previousState: WalletStoreState;
  nextState: WalletStoreState;
  timestamp: Date;
}

export type StoreMiddleware = (
  context: StoreMiddlewareContext
) => void | Promise<void>;

/**
 * Middleware for store state changes
 * Can be used for logging, analytics, persistence, etc.
 */
class WalletStoreMiddlewareManager {
  private middlewares: StoreMiddleware[] = [];

  /**
   * Add middleware to the store
   */
  use(middleware: StoreMiddleware): () => void {
    this.middlewares.push(middleware);
    
    // Return unsubscribe function
    return () => {
      const index = this.middlewares.indexOf(middleware);
      if (index > -1) {
        this.middlewares.splice(index, 1);
      }
    };
  }

  /**
   * Execute all middlewares
   */
  async execute(
    action: string,
    previousState: WalletStoreState,
    nextState: WalletStoreState
  ): Promise<void> {
    const context: StoreMiddlewareContext = {
      action,
      previousState,
      nextState,
      timestamp: new Date(),
    };

    // Execute middlewares sequentially
    for (const middleware of this.middlewares) {
      try {
        await middleware(context);
      } catch (error) {
        console.error('Wallet store middleware error:', error);
        // Continue executing other middlewares even if one fails
      }
    }
  }

  /**
   * Clear all middlewares
   */
  clear(): void {
    this.middlewares = [];
  }
}

// ============================================
// Wallet Store Implementation
// ============================================

class WalletStoreImpl {
  private state: WalletStoreState;
  private subscribers: Set<WalletStoreSubscriber> = new Set();
  private middlewareManager: WalletStoreMiddlewareManager;

  constructor() {
    this.state = this.createInitialState();
    this.middlewareManager = new WalletStoreMiddlewareManager();
  }

  /**
   * Create initial state
   */
  private createInitialState(): WalletStoreState {
    return {
      wallet: null,
      status: 'idle',
      error: null,
      lastOperation: null,
      lastUpdated: null,
      transactionState: {
        isProcessing: false,
        currentTransaction: null,
        transactionHistory: [],
        pendingTransactions: [],
      },
      claimEligibility: {
        canClaim: true,
        lastClaimTime: null,
        hoursUntilNextClaim: null,
        nextClaimTime: null,
      },
      stats: null,
    };
  }

  /**
   * Get current state (immutable)
   */
  getState(): Readonly<WalletStoreState> {
    return { ...this.state };
  }

  /**
   * Set wallet and update computed values
   */
  async setWallet(wallet: WalletSummary | null): Promise<void> {
    const previousState = this.getState();
    this.state = {
      ...this.state,
      wallet,
    };
    this.updateComputedValues(wallet);
    await this.middlewareManager.execute('setWallet', previousState, this.getState());
    this.notifySubscribers();
  }

  /**
   * Set status
   */
  async setStatus(status: WalletStatus): Promise<void> {
    const previousState = this.getState();
    this.state = {
      ...this.state,
      status,
    };
    await this.middlewareManager.execute('setStatus', previousState, this.getState());
    this.notifySubscribers();
  }

  /**
   * Set error
   */
  async setError(error: WalletError | null): Promise<void> {
    const previousState = this.getState();
    this.state = {
      ...this.state,
      error,
    };
    await this.middlewareManager.execute('setError', previousState, this.getState());
    this.notifySubscribers();
  }

  /**
   * Set last operation
   */
  async setLastOperation(operation: WalletOperation | null): Promise<void> {
    const previousState = this.getState();
    this.state = {
      ...this.state,
      lastOperation: operation,
    };
    await this.middlewareManager.execute('setLastOperation', previousState, this.getState());
    this.notifySubscribers();
  }

  /**
   * Set last updated timestamp
   */
  async setLastUpdated(date: Date | null): Promise<void> {
    const previousState = this.getState();
    this.state = {
      ...this.state,
      lastUpdated: date,
    };
    await this.middlewareManager.execute('setLastUpdated', previousState, this.getState());
    this.notifySubscribers();
  }

  /**
   * Update computed values from wallet
   */
  async updateComputedValues(wallet: WalletSummary | null): Promise<void> {
    const previousState = this.getState();
    this.state = {
      ...this.state,
      claimEligibility: calculateClaimEligibility(wallet),
      stats: calculateWalletStats(wallet),
    };
    await this.middlewareManager.execute('updateComputedValues', previousState, this.getState());
    this.notifySubscribers();
  }

  /**
   * Reset store to initial state
   */
  async reset(): Promise<void> {
    const previousState = this.getState();
    this.state = this.createInitialState();
    await this.middlewareManager.execute('reset', previousState, this.getState());
    this.notifySubscribers();
  }

  /**
   * Set loading state for an operation
   */
  async setLoading(operation: WalletOperation): Promise<void> {
    const previousState = this.getState();
    this.state = {
      ...this.state,
      status: this.mapOperationToStatus(operation),
      error: null,
      lastOperation: operation,
    };
    await this.middlewareManager.execute('setLoading', previousState, this.getState());
    this.notifySubscribers();
  }

  /**
   * Set success state with wallet data
   */
  async setSuccess(wallet: WalletSummary | null): Promise<void> {
    const previousState = this.getState();
    this.state = {
      ...this.state,
      wallet,
      status: 'success',
      error: null,
      lastUpdated: new Date(),
    };
    await this.updateComputedValues(wallet);
    await this.middlewareManager.execute('setSuccess', previousState, this.getState());
    this.notifySubscribers();
  }

  /**
   * Set failure state with error
   */
  async setFailure(error: WalletError, operation: WalletOperation | null): Promise<void> {
    const previousState = this.getState();
    this.state = {
      ...this.state,
      status: 'error',
      error,
      lastOperation: operation,
    };
    await this.middlewareManager.execute('setFailure', previousState, this.getState());
    this.notifySubscribers();
  }

  /**
   * Map operation to status
   */
  private mapOperationToStatus(operation: WalletOperation): WalletStatus {
    switch (operation) {
      case 'load':
        return 'loading';
      case 'refresh':
        return 'refreshing';
      case 'claim':
        return 'claiming';
      default:
        return 'loading';
    }
  }

  /**
   * Subscribe to state changes
   */
  subscribe(subscriber: WalletStoreSubscriber): () => void {
    this.subscribers.add(subscriber);
    
    // Immediately call subscriber with current state
    subscriber(this.getState());
    
    // Return unsubscribe function
    return () => {
      this.subscribers.delete(subscriber);
    };
  }

  /**
   * Notify all subscribers
   */
  private notifySubscribers(): void {
    const state = this.getState();
    this.subscribers.forEach(subscriber => {
      try {
        subscriber(state);
      } catch (error) {
        console.error('Error in wallet store subscriber:', error);
      }
    });
  }

  /**
   * Set transaction processing state
   */
  async setTransactionProcessing(isProcessing: boolean): Promise<void> {
    const previousState = this.getState();
    this.state = {
      ...this.state,
      transactionState: {
        ...this.state.transactionState,
        isProcessing,
      },
    };
    await this.middlewareManager.execute('setTransactionProcessing', previousState, this.getState());
    this.notifySubscribers();
  }

  /**
   * Set current transaction
   */
  async setCurrentTransaction(transaction: CreditTransaction | null): Promise<void> {
    const previousState = this.getState();
    this.state = {
      ...this.state,
      transactionState: {
        ...this.state.transactionState,
        currentTransaction: transaction,
      },
    };
    await this.middlewareManager.execute('setCurrentTransaction', previousState, this.getState());
    this.notifySubscribers();
  }

  /**
   * Add transaction to history
   */
  async addTransactionToHistory(transaction: CreditTransaction): Promise<void> {
    const previousState = this.getState();
    this.state = {
      ...this.state,
      transactionState: {
        ...this.state.transactionState,
        transactionHistory: [
          transaction,
          ...this.state.transactionState.transactionHistory.slice(0, 99), // Keep last 100
        ],
      },
    };
    await this.middlewareManager.execute('addTransactionToHistory', previousState, this.getState());
    this.notifySubscribers();
  }

  /**
   * Add pending transaction
   */
  async addPendingTransaction(transaction: {
    id: string;
    operation: string;
    amount: number;
    timestamp: Date;
  }): Promise<void> {
    const previousState = this.getState();
    this.state = {
      ...this.state,
      transactionState: {
        ...this.state.transactionState,
        pendingTransactions: [...this.state.transactionState.pendingTransactions, transaction],
      },
    };
    await this.middlewareManager.execute('addPendingTransaction', previousState, this.getState());
    this.notifySubscribers();
  }

  /**
   * Remove pending transaction
   */
  async removePendingTransaction(id: string): Promise<void> {
    const previousState = this.getState();
    this.state = {
      ...this.state,
      transactionState: {
        ...this.state.transactionState,
        pendingTransactions: this.state.transactionState.pendingTransactions.filter(
          t => t.id !== id
        ),
      },
    };
    await this.middlewareManager.execute('removePendingTransaction', previousState, this.getState());
    this.notifySubscribers();
  }

  /**
   * Clear transaction state
   */
  async clearTransactionState(): Promise<void> {
    const previousState = this.getState();
    this.state = {
      ...this.state,
      transactionState: {
        isProcessing: false,
        currentTransaction: null,
        transactionHistory: [],
        pendingTransactions: [],
      },
    };
    await this.middlewareManager.execute('clearTransactionState', previousState, this.getState());
    this.notifySubscribers();
  }

  /**
   * Get actions interface
   * Note: Actions are now async due to middleware support
   */
  getActions(): WalletStoreActions {
    // Wrap async actions to maintain synchronous interface for backwards compatibility
    return {
      setWallet: (wallet: WalletSummary | null) => {
        this.setWallet(wallet).catch(err => console.error('setWallet error:', err));
      },
      setStatus: (status: WalletStatus) => {
        this.setStatus(status).catch(err => console.error('setStatus error:', err));
      },
      setError: (error: WalletError | null) => {
        this.setError(error).catch(err => console.error('setError error:', err));
      },
      setLastOperation: (operation: WalletOperation | null) => {
        this.setLastOperation(operation).catch(err => console.error('setLastOperation error:', err));
      },
      setLastUpdated: (date: Date | null) => {
        this.setLastUpdated(date).catch(err => console.error('setLastUpdated error:', err));
      },
      setTransactionProcessing: (isProcessing: boolean) => {
        this.setTransactionProcessing(isProcessing).catch(err => console.error('setTransactionProcessing error:', err));
      },
      setCurrentTransaction: (transaction: CreditTransaction | null) => {
        this.setCurrentTransaction(transaction).catch(err => console.error('setCurrentTransaction error:', err));
      },
      addTransactionToHistory: (transaction: CreditTransaction) => {
        this.addTransactionToHistory(transaction).catch(err => console.error('addTransactionToHistory error:', err));
      },
      addPendingTransaction: (transaction: {
        id: string;
        operation: string;
        amount: number;
        timestamp: Date;
      }) => {
        this.addPendingTransaction(transaction).catch(err => console.error('addPendingTransaction error:', err));
      },
      removePendingTransaction: (id: string) => {
        this.removePendingTransaction(id).catch(err => console.error('removePendingTransaction error:', err));
      },
      clearTransactionState: () => {
        this.clearTransactionState().catch(err => console.error('clearTransactionState error:', err));
      },
      updateComputedValues: (wallet: WalletSummary | null) => {
        this.updateComputedValues(wallet).catch(err => console.error('updateComputedValues error:', err));
      },
      reset: () => {
        this.reset().catch(err => console.error('reset error:', err));
      },
      setLoading: (operation: WalletOperation) => {
        this.setLoading(operation).catch(err => console.error('setLoading error:', err));
      },
      setSuccess: (wallet: WalletSummary | null) => {
        this.setSuccess(wallet).catch(err => console.error('setSuccess error:', err));
      },
      setFailure: (error: WalletError, operation: WalletOperation | null) => {
        this.setFailure(error, operation).catch(err => console.error('setFailure error:', err));
      },
    };
  }

  /**
   * Add middleware to the store
   */
  useMiddleware(middleware: StoreMiddleware): () => void {
    return this.middlewareManager.use(middleware);
  }

  /**
   * Clear all middlewares
   */
  clearMiddlewares(): void {
    this.middlewareManager.clear();
  }

  /**
   * Get full store interface
   */
  getStore(): WalletStore {
    return {
      ...this.getState(),
      ...this.getActions(),
    };
  }
}

// ============================================
// Singleton Store Instance
// ============================================

/**
 * Global wallet store instance
 * Single source of truth for wallet state
 */
export const walletStore = new WalletStoreImpl();

// ============================================
// Store Helper Functions
// ============================================

/**
 * Get current wallet store state
 */
export const getWalletStoreState = (): Readonly<WalletStoreState> => {
  return walletStore.getState();
};

/**
 * Get wallet store actions
 */
export const getWalletStoreActions = (): WalletStoreActions => {
  return walletStore.getActions();
};

/**
 * Get full wallet store
 */
export const getWalletStore = (): WalletStore => {
  return walletStore.getStore();
};

/**
 * Subscribe to wallet store changes
 */
export const subscribeToWalletStore = (
  subscriber: WalletStoreSubscriber
): (() => void) => {
  return walletStore.subscribe(subscriber);
};

