/**
 * Wallet Actions - Unified Action Creators
 * 
 * Centralized action creators for wallet operations.
 * Provides a DRY, consistent interface for all wallet operations.
 * 
 * Industry Best Practices:
 * - Single responsibility principle
 * - DRY (Don't Repeat Yourself)
 * - Consistent error handling
 * - Type-safe action creators
 * - Saga pattern integration
 * - Optimistic updates support
 */

import { walletStore, getWalletStoreActions } from './store';
import { 
  createLoadWalletSaga, 
  createClaimCreditsSaga 
} from './walletService';
import { WalletErrorFactory, WalletError } from './errors';
import type { WalletOperation } from './types';

// ============================================
// Action Result Types
// ============================================

export interface WalletActionResult<T = any> {
  success: boolean;
  data?: T;
  error?: WalletError;
}

// ============================================
// Action Options
// ============================================

export interface WalletActionOptions {
  /**
   * Whether to use optimistic updates
   */
  optimistic?: boolean;
  
  /**
   * Whether to throw errors instead of returning them
   */
  throwOnError?: boolean;
  
  /**
   * Operation metadata
   */
  metadata?: Record<string, unknown>;
}

// ============================================
// Unified Action Executor
// ============================================

/**
 * Execute a wallet operation with unified error handling and state management
 */
async function executeWalletOperation<T>(
  operation: WalletOperation,
  sagaExecutor: () => Promise<T>,
  options: WalletActionOptions = {}
): Promise<WalletActionResult<T>> {
  const actions = getWalletStoreActions();
  
  try {
    // Set loading state
    actions.setLoading(operation);
    
    // Execute saga
    const result = await sagaExecutor();
    
    // Set success state
    if (result && typeof result === 'object' && 'balance' in result) {
      // Assume it's a WalletSummary
      actions.setSuccess(result as any);
    } else {
      actions.setStatus('success');
    }
    
    actions.setLastUpdated(new Date());
    
    return {
      success: true,
      data: result,
    };
  } catch (error: unknown) {
    const walletError = error instanceof WalletError
      ? error
      : WalletErrorFactory.fromApiError(error as Error, {
          operation,
          ...options.metadata,
        });
    
    // Set failure state
    actions.setFailure(walletError, operation);
    
    // Throw if requested
    if (options.throwOnError) {
      throw walletError;
    }
    
    return {
      success: false,
      error: walletError,
    };
  }
}

// ============================================
// Action Creators
// ============================================

/**
 * Load wallet action
 * 
 * @example
 * const result = await loadWalletAction();
 * if (result.success) {
 *   console.log('Wallet loaded:', result.data);
 * } else {
 *   console.error('Failed:', result.error);
 * }
 */
export async function loadWalletAction(
  options: WalletActionOptions = {}
): Promise<WalletActionResult> {
  const saga = createLoadWalletSaga();
  
  return executeWalletOperation(
    'load',
    async () => {
      const sagaResult = await saga.execute();
      
      if (sagaResult.status === 'completed' && sagaResult.result) {
        return sagaResult.result;
      }
      
      if (sagaResult.error) {
        throw sagaResult.error;
      }
      
      throw WalletErrorFactory.createUnknownError(
        new Error('Load operation completed without result'),
        { operation: 'load' }
      );
    },
    options
  );
}

/**
 * Refresh wallet action
 * Same as load but with refresh operation type
 */
export async function refreshWalletAction(
  options: WalletActionOptions = {}
): Promise<WalletActionResult> {
  const saga = createLoadWalletSaga();
  
  return executeWalletOperation(
    'refresh',
    async () => {
      const sagaResult = await saga.execute();
      
      if (sagaResult.status === 'completed' && sagaResult.result) {
        return sagaResult.result;
      }
      
      if (sagaResult.error) {
        throw sagaResult.error;
      }
      
      throw WalletErrorFactory.createUnknownError(
        new Error('Refresh operation completed without result'),
        { operation: 'refresh' }
      );
    },
    options
  );
}

/**
 * Claim credits action
 * 
 * @example
 * const result = await claimCreditsAction();
 * if (result.success) {
 *   console.log('Credits claimed!');
 * } else {
 *   console.error('Failed:', result.error?.message);
 * }
 */
export async function claimCreditsAction(
  options: WalletActionOptions = {}
): Promise<WalletActionResult> {
  const actions = getWalletStoreActions();
  const state = walletStore.getState();
  
  // Check eligibility before claiming
  if (!state.claimEligibility.canClaim) {
    const error = WalletErrorFactory.createClaimCooldownError(
      state.claimEligibility.hoursUntilNextClaim ?? 24,
      { operation: 'claim' }
    );
    
    if (options.throwOnError) {
      throw error;
    }
    
    actions.setFailure(error, 'claim');
    
    return {
      success: false,
      error,
    };
  }
  
  const saga = createClaimCreditsSaga();
  
  return executeWalletOperation(
    'claim',
    async () => {
      const sagaResult = await saga.execute();
      
      if (sagaResult.status === 'completed' && sagaResult.result) {
        return sagaResult.result;
      }
      
      if (sagaResult.error) {
        throw sagaResult.error;
      }
      
      throw WalletErrorFactory.createClaimFailedError(
        new Error('Claim operation completed without result'),
        { operation: 'claim' }
      );
    },
    options
  );
}

/**
 * Reset wallet state action
 */
export function resetWalletAction(): void {
  const actions = getWalletStoreActions();
  actions.reset();
}

// ============================================
// Batch Actions
// ============================================

/**
 * Execute multiple wallet operations in sequence
 */
export async function executeWalletActions<T extends WalletActionResult[]>(
  actions: Array<() => Promise<WalletActionResult>>,
  options: WalletActionOptions = {}
): Promise<T> {
  const results: WalletActionResult[] = [];
  
  for (const action of actions) {
    const result = await action();
    results.push(result);
    
    // Stop on first failure if throwOnError is true
    if (!result.success && options.throwOnError) {
      break;
    }
  }
  
  return results as T;
}

