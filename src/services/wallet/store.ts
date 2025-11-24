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
// Wallet Store Implementation
// ============================================

class WalletStoreImpl {
  private state: WalletStoreState;
  private subscribers: Set<WalletStoreSubscriber> = new Set();

  constructor() {
    this.state = this.createInitialState();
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
  setWallet(wallet: WalletSummary | null): void {
    this.state = {
      ...this.state,
      wallet,
    };
    this.updateComputedValues(wallet);
    this.notifySubscribers();
  }

  /**
   * Set status
   */
  setStatus(status: WalletStatus): void {
    this.state = {
      ...this.state,
      status,
    };
    this.notifySubscribers();
  }

  /**
   * Set error
   */
  setError(error: WalletError | null): void {
    this.state = {
      ...this.state,
      error,
    };
    this.notifySubscribers();
  }

  /**
   * Set last operation
   */
  setLastOperation(operation: WalletOperation | null): void {
    this.state = {
      ...this.state,
      lastOperation: operation,
    };
    this.notifySubscribers();
  }

  /**
   * Set last updated timestamp
   */
  setLastUpdated(date: Date | null): void {
    this.state = {
      ...this.state,
      lastUpdated: date,
    };
    this.notifySubscribers();
  }

  /**
   * Update computed values from wallet
   */
  updateComputedValues(wallet: WalletSummary | null): void {
    this.state = {
      ...this.state,
      claimEligibility: calculateClaimEligibility(wallet),
      stats: calculateWalletStats(wallet),
    };
    this.notifySubscribers();
  }

  /**
   * Reset store to initial state
   */
  reset(): void {
    this.state = this.createInitialState();
    this.notifySubscribers();
  }

  /**
   * Set loading state for an operation
   */
  setLoading(operation: WalletOperation): void {
    this.state = {
      ...this.state,
      status: this.mapOperationToStatus(operation),
      error: null,
      lastOperation: operation,
    };
    this.notifySubscribers();
  }

  /**
   * Set success state with wallet data
   */
  setSuccess(wallet: WalletSummary | null): void {
    this.state = {
      ...this.state,
      wallet,
      status: 'success',
      error: null,
      lastUpdated: new Date(),
    };
    this.updateComputedValues(wallet);
    this.notifySubscribers();
  }

  /**
   * Set failure state with error
   */
  setFailure(error: WalletError, operation: WalletOperation | null): void {
    this.state = {
      ...this.state,
      status: 'error',
      error,
      lastOperation: operation,
    };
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
   * Get actions interface
   */
  getActions(): WalletStoreActions {
    return {
      setWallet: this.setWallet.bind(this),
      setStatus: this.setStatus.bind(this),
      setError: this.setError.bind(this),
      setLastOperation: this.setLastOperation.bind(this),
      setLastUpdated: this.setLastUpdated.bind(this),
      updateComputedValues: this.updateComputedValues.bind(this),
      reset: this.reset.bind(this),
      setLoading: this.setLoading.bind(this),
      setSuccess: this.setSuccess.bind(this),
      setFailure: this.setFailure.bind(this),
    };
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

