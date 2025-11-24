/**
 * Wallet Context
 * 
 * Centralized wallet state management.
 * Single source of truth for wallet data across the application.
 * 
 * Industry Best Practices:
 * - Centralized state management
 * - Saga pattern for operations
 * - Consistent error handling
 * - Automatic refresh mechanisms
 * - Optimistic updates
 */

import React, { createContext, useContext, ReactNode, useState, useCallback, useEffect, useMemo } from 'react';
import { useAuth } from './AuthContext';
import { 
  getWalletSummary, 
  claimDailyCredits,
  calculateClaimEligibility,
  calculateWalletStats,
  createLoadWalletSaga,
  createClaimCreditsSaga,
} from '../services/wallet/walletService';
import { WalletErrorFactory, WalletError } from '../services/wallet/errors';
import type { 
  WalletSummary, 
  WalletStatus, 
  WalletOperation,
  ClaimEligibility,
  WalletStats,
} from '../services/wallet/types';

// ============================================
// Context Types
// ============================================

interface WalletContextType {
  // State
  wallet: WalletSummary | null;
  status: WalletStatus;
  error: WalletError | null;
  
  // Computed values
  balance: number;
  claimEligibility: ClaimEligibility;
  stats: WalletStats | null;
  
  // Operations
  loadWallet: () => Promise<void>;
  refreshWallet: () => Promise<void>;
  claimCredits: () => Promise<void>;
  
  // Status flags
  isLoading: boolean;
  isRefreshing: boolean;
  isClaiming: boolean;
  hasError: boolean;
  
  // Operation status
  lastOperation: WalletOperation | null;
  lastUpdated: Date | null;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const useWallet = () => {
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
  const [wallet, setWallet] = useState<WalletSummary | null>(null);
  const [status, setStatus] = useState<WalletStatus>('idle');
  const [error, setError] = useState<WalletError | null>(null);
  const [lastOperation, setLastOperation] = useState<WalletOperation | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Computed values
  const balance = useMemo(() => wallet?.balance ?? 0, [wallet]);
  const claimEligibility = useMemo(() => calculateClaimEligibility(wallet), [wallet]);
  const stats = useMemo(() => calculateWalletStats(wallet), [wallet]);
  
  // Status flags
  const isLoading = status === 'loading';
  const isRefreshing = status === 'refreshing';
  const isClaiming = status === 'claiming';
  const hasError = status === 'error';

  /**
   * Load wallet with saga pattern
   */
  const loadWallet = useCallback(async (isRefresh = false) => {
    if (!isAuth || !user) {
      setStatus('idle');
      setWallet(null);
      return;
    }

    try {
      setStatus(isRefresh ? 'refreshing' : 'loading');
      setError(null);
      setLastOperation('load');

      // Use saga pattern for load operation
      const saga = createLoadWalletSaga();
      const result = await saga.execute();

      if (result.status === 'completed' && result.result) {
        setWallet(result.result);
        setStatus('success');
        setLastUpdated(new Date());
      } else if (result.error) {
        throw result.error;
      } else {
        throw WalletErrorFactory.createUnknownError(
          new Error('Load operation completed without result'),
          { operation: 'load' }
        );
      }
    } catch (err: unknown) {
      const walletError = err instanceof WalletError 
        ? err 
        : WalletErrorFactory.fromApiError(err as Error, { operation: 'load' });
      
      setError(walletError);
      setStatus('error');
      console.error('Failed to load wallet:', walletError);
    }
  }, [isAuth, user]);

  /**
   * Refresh wallet (same as load but with refresh status)
   */
  const refreshWallet = useCallback(async () => {
    await loadWallet(true);
  }, [loadWallet]);

  /**
   * Claim daily credits with saga pattern
   */
  const claimCredits = useCallback(async () => {
    if (!isAuth || !user) {
      throw WalletErrorFactory.createWalletNotFoundError(user?.id);
    }

    // Check eligibility before claiming
    if (!claimEligibility.canClaim) {
      throw WalletErrorFactory.createClaimCooldownError(
        claimEligibility.hoursUntilNextClaim ?? 24,
        { operation: 'claim' }
      );
    }

    try {
      setStatus('claiming');
      setError(null);
      setLastOperation('claim');

      // Use saga pattern for claim operation
      const saga = createClaimCreditsSaga();
      const result = await saga.execute();

      if (result.status === 'completed' && result.result) {
        // Update wallet with new data
        setWallet(result.result);
        setStatus('success');
        setLastUpdated(new Date());
      } else if (result.error) {
        throw result.error;
      } else {
        throw WalletErrorFactory.createClaimFailedError(
          new Error('Claim operation completed without result'),
          { operation: 'claim' }
        );
      }
    } catch (err: unknown) {
      const walletError = err instanceof WalletError 
        ? err 
        : WalletErrorFactory.fromApiError(err as Error, { operation: 'claim' });
      
      setError(walletError);
      setStatus('error');
      throw walletError; // Re-throw for component-level handling
    }
  }, [isAuth, user, claimEligibility]);

  // Auto-load wallet when user is authenticated
  useEffect(() => {
    if (isAuth && user) {
      loadWallet();
    } else {
      setWallet(null);
      setStatus('idle');
      setError(null);
    }
  }, [isAuth, user, loadWallet]);

  // Auto-refresh mechanism
  useEffect(() => {
    if (!isAuth || !user || autoRefreshInterval <= 0) {
      return;
    }

    const interval = setInterval(() => {
      // Only auto-refresh if not already loading/claiming
      if (status === 'idle' || status === 'success' || status === 'error') {
        refreshWallet();
      }
    }, autoRefreshInterval);

    return () => clearInterval(interval);
  }, [isAuth, user, autoRefreshInterval, refreshWallet, status]);

  const value: WalletContextType = useMemo(() => ({
    // State
    wallet,
    status,
    error,
    
    // Computed values
    balance,
    claimEligibility,
    stats,
    
    // Operations
    loadWallet,
    refreshWallet,
    claimCredits,
    
    // Status flags
    isLoading,
    isRefreshing,
    isClaiming,
    hasError,
    
    // Operation status
    lastOperation,
    lastUpdated,
  }), [
    wallet,
    status,
    error,
    balance,
    claimEligibility,
    stats,
    loadWallet,
    refreshWallet,
    claimCredits,
    isLoading,
    isRefreshing,
    isClaiming,
    hasError,
    lastOperation,
    lastUpdated,
  ]);

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
};

