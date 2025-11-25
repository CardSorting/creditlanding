/**
 * Wallet Selectors
 * 
 * Memoized selectors for derived wallet state.
 * Provides computed values with memoization for performance.
 * 
 * Industry Best Practices:
 * - Memoized selectors for performance
 * - Single source of truth for computed values
 * - Reusable selector functions
 * - Type-safe selectors
 * - Clear selector naming
 */

import type { WalletSummary, CreditTransaction } from './types';
import type { WalletStoreState } from './store';
import { walletStore } from './store';

// ============================================
// Selector Cache (Simple memoization)
// ============================================

interface SelectorCache {
  [key: string]: {
    value: any;
    timestamp: number;
  };
}

const cache: SelectorCache = {};
const CACHE_TTL = 100; // 100ms cache TTL

/**
 * Clear selector cache
 */
export function clearSelectorCache(): void {
  Object.keys(cache).forEach(key => delete cache[key]);
}

/**
 * Get cached value or compute and cache
 */
function getCachedValue<T>(
  key: string,
  compute: () => T,
  ttl: number = CACHE_TTL
): T {
  const cached = cache[key];
  const now = Date.now();

  if (cached && (now - cached.timestamp) < ttl) {
    return cached.value as T;
  }

  const value = compute();
  cache[key] = { value, timestamp: now };
  return value;
}

// ============================================
// Base Selectors
// ============================================

/**
 * Select wallet summary
 */
export const selectWallet = (state: WalletStoreState): WalletSummary | null => {
  return state.wallet;
};

/**
 * Select wallet balance
 */
export const selectBalance = (state: WalletStoreState): number => {
  return getCachedValue('balance', () => state.wallet?.balance ?? 0);
};

/**
 * Select wallet status
 */
export const selectStatus = (state: WalletStoreState) => {
  return state.status;
};

/**
 * Select wallet error
 */
export const selectError = (state: WalletStoreState) => {
  return state.error;
};

/**
 * Select claim eligibility
 */
export const selectClaimEligibility = (state: WalletStoreState) => {
  return state.claimEligibility;
};

/**
 * Select wallet stats
 */
export const selectStats = (state: WalletStoreState) => {
  return state.stats;
};

/**
 * Select transactions
 */
export const selectTransactions = (state: WalletStoreState): CreditTransaction[] => {
  return getCachedValue('transactions', () => state.wallet?.transactions ?? []);
};

// ============================================
// Derived Selectors
// ============================================

/**
 * Select if wallet is loading
 */
export const selectIsLoading = (state: WalletStoreState): boolean => {
  return state.status === 'loading';
};

/**
 * Select if wallet is refreshing
 */
export const selectIsRefreshing = (state: WalletStoreState): boolean => {
  return state.status === 'refreshing';
};

/**
 * Select if wallet is claiming
 */
export const selectIsClaiming = (state: WalletStoreState): boolean => {
  return state.status === 'claiming';
};

/**
 * Select if wallet has error
 */
export const selectHasError = (state: WalletStoreState): boolean => {
  return state.status === 'error' && state.error !== null;
};

/**
 * Select if wallet is idle
 */
export const selectIsIdle = (state: WalletStoreState): boolean => {
  return state.status === 'idle';
};

/**
 * Select if wallet is in success state
 */
export const selectIsSuccess = (state: WalletStoreState): boolean => {
  return state.status === 'success';
};

/**
 * Select can claim credits
 */
export const selectCanClaim = (state: WalletStoreState): boolean => {
  return state.claimEligibility.canClaim;
};

/**
 * Select hours until next claim
 */
export const selectHoursUntilNextClaim = (state: WalletStoreState): number | null => {
  return state.claimEligibility.hoursUntilNextClaim;
};

/**
 * Select next claim time
 */
export const selectNextClaimTime = (state: WalletStoreState): Date | null => {
  return state.claimEligibility.nextClaimTime;
};

/**
 * Select recent transactions
 */
export const selectRecentTransactions = (
  state: WalletStoreState,
  limit: number = 10
): CreditTransaction[] => {
  const key = `recent-transactions-${limit}`;
  return getCachedValue(key, () => {
    const transactions = state.wallet?.transactions ?? [];
    return [...transactions]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, limit);
  });
};

/**
 * Select transactions by type
 */
export const selectTransactionsByType = (
  state: WalletStoreState,
  type: CreditTransaction['type']
): CreditTransaction[] => {
  const key = `transactions-by-type-${type}`;
  return getCachedValue(key, () => {
    const transactions = state.wallet?.transactions ?? [];
    return transactions.filter((tx: CreditTransaction) => tx.type === type);
  });
};

/**
 * Select total earned
 */
export const selectTotalEarned = (state: WalletStoreState): number => {
  return getCachedValue('total-earned', () => {
    const stats = state.stats;
    return stats?.totalEarned ?? 0;
  });
};

/**
 * Select total spent
 */
export const selectTotalSpent = (state: WalletStoreState): number => {
  return getCachedValue('total-spent', () => {
    const stats = state.stats;
    return stats?.totalSpent ?? 0;
  });
};

/**
 * Select net balance
 */
export const selectNetBalance = (state: WalletStoreState): number => {
  return getCachedValue('net-balance', () => {
    const stats = state.stats;
    return stats?.netBalance ?? 0;
  });
};

/**
 * Select transaction count
 */
export const selectTransactionCount = (state: WalletStoreState): number => {
  return getCachedValue('transaction-count', () => {
    const stats = state.stats;
    return stats?.totalTransactions ?? 0;
  });
};

/**
 * Select has sufficient balance
 */
export const selectHasSufficientBalance = (
  state: WalletStoreState,
  amount: number
): boolean => {
  const key = `sufficient-balance-${amount}`;
  return getCachedValue(key, () => {
    const balance = state.wallet?.balance ?? 0;
    return balance >= amount;
  });
};

// ============================================
// Hook-based Selectors (for React)
// ============================================

/**
 * Get current state and apply selector
 * Useful for React hooks
 */
export function useWalletSelector<T>(
  selector: (state: WalletStoreState) => T
): T {
  const state = walletStore.getState();
  return selector(state);
}

