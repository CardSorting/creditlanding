/**
 * Wallet Operations Hook
 * 
 * Custom hooks for wallet operations to reduce boilerplate.
 * Provides convenient wrappers around wallet operations.
 */

import { useCallback } from 'react';
import { useWallet } from '../contexts/WalletContext';
import { WalletError } from '../services/wallet/errors';

/**
 * Hook for wallet operations with error handling
 */
export function useWalletOperations() {
  const { 
    claimCredits, 
    refreshWallet, 
    loadWallet,
    isClaiming,
    isRefreshing,
    isLoading,
    claimEligibility,
  } = useWallet();

  /**
   * Handle claim credits with error handling
   */
  const handleClaimCredits = useCallback(async (): Promise<{ success: boolean; error?: WalletError }> => {
    try {
      await claimCredits();
      return { success: true };
    } catch (error) {
      if (error instanceof WalletError) {
        return { success: false, error };
      }
      return { 
        success: false, 
        error: new WalletError({
          code: 'UNKNOWN_ERROR' as any,
          message: error instanceof Error ? error.message : 'Unknown error occurred',
        }),
      };
    }
  }, [claimCredits]);

  /**
   * Handle refresh wallet with error handling
   */
  const handleRefreshWallet = useCallback(async (): Promise<{ success: boolean; error?: WalletError }> => {
    try {
      await refreshWallet();
      return { success: true };
    } catch (error) {
      if (error instanceof WalletError) {
        return { success: false, error };
      }
      return { 
        success: false, 
        error: new WalletError({
          code: 'UNKNOWN_ERROR' as any,
          message: error instanceof Error ? error.message : 'Unknown error occurred',
        }),
      };
    }
  }, [refreshWallet]);

  /**
   * Check if claim is available
   */
  const canClaim = claimEligibility.canClaim;

  /**
   * Get hours until next claim
   */
  const hoursUntilNextClaim = claimEligibility.hoursUntilNextClaim;

  /**
   * Get next claim time
   */
  const nextClaimTime = claimEligibility.nextClaimTime;

  return {
    // Operations
    claimCredits: handleClaimCredits,
    refreshWallet: handleRefreshWallet,
    loadWallet,
    
    // Status
    isClaiming,
    isRefreshing,
    isLoading,
    
    // Claim eligibility
    canClaim,
    hoursUntilNextClaim,
    nextClaimTime,
    claimEligibility,
  };
}

