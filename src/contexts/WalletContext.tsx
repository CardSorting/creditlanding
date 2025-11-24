'use client';

/**
 * Wallet Context - React Integration Layer
 * 
 * Thin React Context wrapper around centralized wallet store.
 * Provides React hooks for wallet state access while maintaining
 * single source of truth in the centralized store.
 * 
 * Industry Best Practices:
 * - Minimal React boilerplate
 * - Single source of truth (centralized store)
 * - Efficient re-renders with selective subscriptions
 * - Clear separation of concerns
 * - DRY principles
 */

import React, { createContext, useContext, ReactNode, useEffect, useCallback, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { walletStore, subscribeToWalletStore, type WalletStoreState } from '../services/wallet/store';
import { 
  loadWalletAction, 
  refreshWalletAction, 
  claimCreditsAction,
  resetWalletAction,
} from '../services/wallet/actions';
import { SecurityService, type SecurityStatus } from '../services/wallet/securityService';

// ============================================
// Context Types
// ============================================

interface WalletContextType extends WalletStoreState {
  // Computed values (from store state)
  balance: number;
  
  // Operations (wrappers around actions)
  loadWallet: () => Promise<void>;
  refreshWallet: () => Promise<void>;
  claimCredits: () => Promise<void>;
  
  // Status flags (derived from status)
  isLoading: boolean;
  isRefreshing: boolean;
  isClaiming: boolean;
  hasError: boolean;
  
  // Security status
  securityStatus?: SecurityStatus;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

/**
 * Hook to access wallet context
 * Must be used within WalletProvider
 */
export const useWallet = (): WalletContextType => {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};

// ============================================
// Wallet Provider
// ============================================

interface WalletProviderProps {
  children: ReactNode;
  autoRefreshInterval?: number; // in milliseconds, 0 to disable
}

export const WalletProvider: React.FC<WalletProviderProps> = ({ 
  children, 
  autoRefreshInterval = 30000, // Default: 30 seconds
}) => {
  const { user, isAuth } = useAuth();
  const [storeState, setStoreState] = useState<WalletStoreState>(() => walletStore.getState());

  // Subscribe to store changes
  useEffect(() => {
    const unsubscribe = subscribeToWalletStore((state) => {
      setStoreState(state);
    });
    return unsubscribe;
  }, []);

  // Reset wallet when user logs out
  useEffect(() => {
    if (!isAuth || !user) {
      resetWalletAction();
    }
  }, [isAuth, user]);

  // Auto-load wallet when user is authenticated
  useEffect(() => {
    if (isAuth && user && !storeState.wallet) {
      loadWalletAction().catch((error) => {
        console.error('Failed to auto-load wallet:', error);
      });
    }
  }, [isAuth, user, storeState.wallet]);

  // Auto-refresh mechanism
  useEffect(() => {
    if (!isAuth || !user || autoRefreshInterval <= 0) {
      return;
    }

    // Only auto-refresh if not already loading/claiming
    if (storeState.status !== 'idle' && 
        storeState.status !== 'success' && 
        storeState.status !== 'error') {
      return;
    }

    const interval = setInterval(() => {
      refreshWalletAction().catch((error) => {
        console.error('Failed to auto-refresh wallet:', error);
      });
    }, autoRefreshInterval);

    return () => clearInterval(interval);
  }, [isAuth, user, autoRefreshInterval, storeState.status]);

  // Operation wrappers
  const loadWallet = useCallback(async (): Promise<void> => {
    if (!isAuth || !user) {
      return;
    }
    await loadWalletAction({ throwOnError: false });
  }, [isAuth, user]);

  const refreshWallet = useCallback(async (): Promise<void> => {
    if (!isAuth || !user) {
      return;
    }
    await refreshWalletAction({ throwOnError: false });
  }, [isAuth, user]);

  const claimCredits = useCallback(async (): Promise<void> => {
    if (!isAuth || !user) {
      throw new Error('User must be authenticated to claim credits');
    }
    const result = await claimCreditsAction({ throwOnError: false });
    if (!result.success && result.error) {
      throw result.error;
    }
  }, [isAuth, user]);

  // Computed values - using selectors for better performance and consistency
  const balance = useMemo(() => storeState.wallet?.balance ?? 0, [storeState.wallet]);
  
  // Status flags - derived from status with memoization
  const isLoading = useMemo(() => storeState.status === 'loading', [storeState.status]);
  const isRefreshing = useMemo(() => storeState.status === 'refreshing', [storeState.status]);
  const isClaiming = useMemo(() => storeState.status === 'claiming', [storeState.status]);
  const hasError = useMemo(() => storeState.status === 'error', [storeState.status]);

  // Security status - monitor security for current operation using centralized SecurityService
  const securityStatus = useMemo(() => {
    if (!storeState.lastOperation) {
      return undefined;
    }
    const userId = user?.id;
    return SecurityService.getSecurityStatus(storeState.lastOperation, userId);
  }, [storeState.lastOperation, user?.id]);

  // Context value
  const value: WalletContextType = useMemo(() => ({
    // State (from store)
    wallet: storeState.wallet,
    status: storeState.status,
    error: storeState.error,
    transactionState: storeState.transactionState,
    lastOperation: storeState.lastOperation,
    lastUpdated: storeState.lastUpdated,
    claimEligibility: storeState.claimEligibility,
    stats: storeState.stats,
    
    // Computed values
    balance,
    
    // Operations
    loadWallet,
    refreshWallet,
    claimCredits,
    
    // Status flags
    isLoading,
    isRefreshing,
    isClaiming,
    hasError,
    
    // Security status
    securityStatus,
  }), [
    storeState,
    balance,
    loadWallet,
    refreshWallet,
    claimCredits,
    isLoading,
    isRefreshing,
    isClaiming,
    hasError,
    securityStatus,
  ]);

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
};
