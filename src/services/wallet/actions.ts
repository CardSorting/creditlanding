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
 * - Centralized action executor
 */

import { walletStore, getWalletStoreActions } from './store';
import { 
  createLoadWalletSaga, 
  createClaimCreditsSaga 
} from './walletService';
import { WalletErrorFactory } from './errors';
import { executeWalletAction, createWalletAction } from './actionExecutor';
import type { WalletSummary } from './types';
import type { WalletActionResult, ActionExecutorOptions } from './actionExecutor';

// ============================================
// Re-export Types from Action Executor
// ============================================

export type { WalletActionResult } from './actionExecutor';

// Type alias for backwards compatibility and cleaner API
export type WalletActionOptions = ActionExecutorOptions;

// ============================================
// Action Creators
// ============================================

/**
 * Load wallet action
 * 
 * Uses centralized action executor with automatic retry and error handling.
 * 
 * @example
 * const result = await loadWalletAction();
 * if (result.success) {
 *   console.log('Wallet loaded:', result.data);
 * } else {
 *   console.error('Failed:', result.error);
 * }
 */
export const loadWalletAction = createWalletAction<WalletSummary>(
  'load',
  () => {
    // Metadata will be injected via saga context
    return createLoadWalletSaga();
  },
  {
    retry: { maxAttempts: 3, enabled: true },
    updateStore: true,
  }
);

/**
 * Refresh wallet action
 * Same as load but with refresh operation type
 * 
 * @example
 * const result = await refreshWalletAction();
 * if (result.success) {
 *   console.log('Wallet refreshed:', result.data);
 * }
 */
export const refreshWalletAction = createWalletAction<WalletSummary>(
  'refresh',
  () => {
    // Metadata will be injected via saga context
    return createLoadWalletSaga();
  },
  {
    retry: { maxAttempts: 3, enabled: true },
    updateStore: true,
  }
);

/**
 * Claim credits action
 * 
 * Checks eligibility before claiming and uses centralized executor.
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
): Promise<WalletActionResult<WalletSummary>> {
  const state = walletStore.getState();
  
  // Check eligibility before claiming
  if (!state.claimEligibility.canClaim) {
    const error = WalletErrorFactory.createClaimCooldownError(
      state.claimEligibility.hoursUntilNextClaim ?? 24,
      { operation: 'claim', ...options.metadata }
    );
    
    if (options.throwOnError) {
      throw error;
    }
    
    getWalletStoreActions().setFailure(error, 'claim');
    
    return {
      success: false,
      error,
      metadata: options.metadata,
    };
  }
  
  return executeWalletAction<WalletSummary>(
    'claim',
    () => Promise.resolve(createClaimCreditsSaga()),
    {
      retry: { maxAttempts: 3, enabled: true },
      updateStore: true,
      ...options,
    }
  );
}

/**
 * Reset wallet state action
 * 
 * @example
 * resetWalletAction(); // Clears all wallet state
 */
export function resetWalletAction(): void {
  getWalletStoreActions().reset();
}

// ============================================
// Batch Actions
// ============================================

/**
 * Execute multiple wallet operations in sequence
 * 
 * @example
 * const results = await executeWalletActions([
 *   () => loadWalletAction(),
 *   () => claimCreditsAction(),
 * ]);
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

