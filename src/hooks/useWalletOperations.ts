/**
 * Wallet Operations Hook
 * 
 * Enhanced wallet operations hook with improved error handling.
 * Provides convenient wrappers around wallet operations using
 * centralized actions.
 * 
 * Industry Best Practices:
 * - DRY principles
 * - Consistent error handling
 * - Type-safe operations
 * - Clear separation of concerns
 */

import { useCallback, useMemo } from 'react';
import { useWallet } from '../contexts/WalletContext';
import { 
  claimCreditsAction, 
  refreshWalletAction,
  loadWalletAction,
  type WalletActionResult,
} from '../services/wallet/actions';
import { WalletError } from '../services/wallet/errors';
import { handleWalletError, isWalletError } from '../services/wallet/errorUtils';

/**
 * Hook for wallet operations with improved error handling
 */
export function useWalletOperations() {
  const { 
    claimCredits: contextClaimCredits,
    refreshWallet: contextRefreshWallet,
    loadWallet: contextLoadWallet,
    isClaiming,
    isRefreshing,
    isLoading,
    claimEligibility,
  } = useWallet();

  /**
   * Handle claim credits with improved error handling
   */
  const handleClaimCredits = useCallback(async (): Promise<WalletActionResult> => {
    try {
      // Use context method which already handles errors
      await contextClaimCredits();
      return { success: true };
    } catch (error) {
      const errorInfo = handleWalletError(error);
      return {
        success: false,
        error: isWalletError(error) 
          ? error 
          : new WalletError({
              code: errorInfo.code as any || 'UNKNOWN_ERROR' as any,
              message: errorInfo.message,
              statusCode: errorInfo.statusCode,
              retryable: errorInfo.retryable,
              context: errorInfo.context,
            }),
      };
    }
  }, [contextClaimCredits]);

  /**
   * Handle refresh wallet with improved error handling
   */
  const handleRefreshWallet = useCallback(async (): Promise<WalletActionResult> => {
    try {
      await contextRefreshWallet();
      return { success: true };
    } catch (error) {
      const errorInfo = handleWalletError(error);
      return {
        success: false,
        error: isWalletError(error)
          ? error
          : new WalletError({
              code: errorInfo.code as any || 'UNKNOWN_ERROR' as any,
              message: errorInfo.message,
              statusCode: errorInfo.statusCode,
              retryable: errorInfo.retryable,
              context: errorInfo.context,
            }),
      };
    }
  }, [contextRefreshWallet]);

  /**
   * Handle load wallet with improved error handling
   */
  const handleLoadWallet = useCallback(async (): Promise<WalletActionResult> => {
    try {
      await contextLoadWallet();
      return { success: true };
    } catch (error) {
      const errorInfo = handleWalletError(error);
      return {
        success: false,
        error: isWalletError(error)
          ? error
          : new WalletError({
              code: errorInfo.code as any || 'UNKNOWN_ERROR' as any,
              message: errorInfo.message,
              statusCode: errorInfo.statusCode,
              retryable: errorInfo.retryable,
              context: errorInfo.context,
            }),
      };
    }
  }, [contextLoadWallet]);

  // Computed values for claim eligibility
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
    // Operations with improved error handling
    claimCredits: handleClaimCredits,
    refreshWallet: handleRefreshWallet,
    loadWallet: handleLoadWallet,
    
    // Status flags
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

