/**
 * Wallet Operations Hook
 * 
 * Enhanced wallet operations hook using modern wallet patterns.
 * Provides convenient wrappers around wallet operations using
 * centralized actions and selectors.
 * 
 * Industry Best Practices:
 * - DRY principles
 * - Consistent error handling
 * - Type-safe operations
 * - Clear separation of concerns
 * - Uses modern action patterns
 */

import { useCallback, useMemo } from 'react';
import { useWallet } from '../contexts/WalletContext';
import { 
  claimCreditsAction, 
  refreshWalletAction,
  loadWalletAction,
  type WalletActionResult,
} from '../services/wallet/actions';

/**
 * Hook for wallet operations with improved error handling
 * Uses modern wallet actions directly for better consistency
 */
export function useWalletOperations() {
  const { 
    claimEligibility,
    isClaiming,
    isRefreshing,
    isLoading,
  } = useWallet();

  /**
   * Handle claim credits using modern action
   */
  const handleClaimCredits = useCallback(async (): Promise<WalletActionResult> => {
    // Use modern action directly - it handles all error handling and state updates
    return await claimCreditsAction({ throwOnError: false });
  }, []);

  /**
   * Handle refresh wallet using modern action
   */
  const handleRefreshWallet = useCallback(async (): Promise<WalletActionResult> => {
    // Use modern action directly
    return await refreshWalletAction({ throwOnError: false });
  }, []);

  /**
   * Handle load wallet using modern action
   */
  const handleLoadWallet = useCallback(async (): Promise<WalletActionResult> => {
    // Use modern action directly
    return await loadWalletAction({ throwOnError: false });
  }, []);

  // Computed values from claim eligibility (already memoized in context)
  const canClaim = useMemo(() => claimEligibility.canClaim, [claimEligibility]);
  const hoursUntilNextClaim = useMemo(
    () => claimEligibility.hoursUntilNextClaim, 
    [claimEligibility]
  );
  const nextClaimTime = useMemo(
    () => claimEligibility.nextClaimTime, 
    [claimEligibility]
  );

  return {
    // Operations using modern actions
    claimCredits: handleClaimCredits,
    refreshWallet: handleRefreshWallet,
    loadWallet: handleLoadWallet,
    
    // Status flags from selectors
    isClaiming,
    isRefreshing,
    isLoading,
    
    // Claim eligibility from selectors
    canClaim,
    hoursUntilNextClaim,
    nextClaimTime,
    claimEligibility, // Full eligibility object for compatibility
  };
}

