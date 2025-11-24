/**
 * Wallet Service
 * 
 * Centralized wallet service with saga pattern support.
 * Single source of truth for wallet operations.
 * 
 * Industry Best Practices:
 * - Centralized service layer
 * - Saga pattern for complex operations
 * - Consistent error handling
 * - DRY principles
 */

import { apiGet, apiPost } from '../../utils/api';
import { WalletErrorFactory } from './errors';
import { WalletSaga, WalletSagaBuilder } from './walletSaga';
import type { WalletSummary, ClaimEligibility, WalletStats } from './types';
import { SecurityService } from './securityService';

/**
 * Get wallet summary (shared between card and avatar marketplaces)
 * Returns only wallet/credit data, not marketplace-specific listings
 */
export const getWalletSummary = async (): Promise<WalletSummary> => {
  try {
    return await apiGet<WalletSummary>('/api/v1/marketplace/seller/wallet');
  } catch (error: unknown) {
    throw WalletErrorFactory.fromApiError(error as Error, { operation: 'getWalletSummary' });
  }
};

/**
 * Claim daily credits (shared between card and avatar marketplaces)
 */
export const claimDailyCredits = async (): Promise<WalletSummary> => {
  try {
    return await apiPost<WalletSummary>('/api/v1/marketplace/seller/credits/claim');
  } catch (error: unknown) {
    throw WalletErrorFactory.fromApiError(error as Error, { operation: 'claimDailyCredits' });
  }
};

/**
 * Calculate claim eligibility from wallet summary
 */
export const calculateClaimEligibility = (wallet: WalletSummary | null): ClaimEligibility => {
  if (!wallet || wallet.transactions.length === 0) {
    return {
      canClaim: true,
      lastClaimTime: null,
      hoursUntilNextClaim: null,
      nextClaimTime: null,
    };
  }

  // Find last claim transaction
  const lastClaim = wallet.transactions
    .filter(tx => tx.type === 'credit_grant')
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0];

  if (!lastClaim) {
    return {
      canClaim: true,
      lastClaimTime: null,
      hoursUntilNextClaim: null,
      nextClaimTime: null,
    };
  }

  // Use UTC dates to avoid timezone issues
  const claimDate = new Date(lastClaim.created_at);
  const now = new Date();
  
  // Ensure dates are valid
  if (isNaN(claimDate.getTime()) || isNaN(now.getTime())) {
    return {
      canClaim: true,
      lastClaimTime: null,
      hoursUntilNextClaim: null,
      nextClaimTime: null,
    };
  }
  
  // Calculate hours since claim using UTC timestamps
  const hoursSinceClaim = (now.getTime() - claimDate.getTime()) / (1000 * 60 * 60);
  const hoursUntilNext = Math.max(0, 24 - hoursSinceClaim);
  
  // Create next claim time in UTC
  const nextClaimTime = new Date(claimDate.getTime() + (24 * 60 * 60 * 1000));

  return {
    canClaim: hoursUntilNext <= 0,
    lastClaimTime: claimDate,
    hoursUntilNextClaim: hoursUntilNext > 0 ? hoursUntilNext : null,
    nextClaimTime: hoursUntilNext > 0 ? nextClaimTime : null,
  };
};

/**
 * Calculate wallet statistics from wallet summary
 */
export const calculateWalletStats = (wallet: WalletSummary | null): WalletStats | null => {
  if (!wallet) return null;

  // Use safe number operations to prevent precision errors
  const totalEarned = wallet.transactions
    .filter(tx => typeof tx.amount === 'number' && tx.amount > 0 && !isNaN(tx.amount))
    .reduce((sum, tx) => {
      const amount = typeof tx.amount === 'number' ? tx.amount : 0;
      // Round to 2 decimal places to prevent floating point errors
      return Math.round((sum + amount) * 100) / 100;
    }, 0);
  
  const totalSpent = Math.abs(wallet.transactions
    .filter(tx => typeof tx.amount === 'number' && tx.amount < 0 && !isNaN(tx.amount))
    .reduce((sum, tx) => {
      const amount = typeof tx.amount === 'number' ? Math.abs(tx.amount) : 0;
      // Round to 2 decimal places to prevent floating point errors
      return Math.round((sum + amount) * 100) / 100;
    }, 0));
  
  const salesCount = wallet.transactions.filter(tx => tx.type === 'sale_credit').length;
  const purchaseCount = wallet.transactions.filter(tx => tx.type === 'purchase_debit').length;
  const grantCount = wallet.transactions.filter(tx => tx.type === 'credit_grant').length;
  
  const salesTotal = wallet.transactions
    .filter(tx => tx.type === 'sale_credit' && typeof tx.amount === 'number' && !isNaN(tx.amount))
    .reduce((sum, tx) => {
      const amount = typeof tx.amount === 'number' ? tx.amount : 0;
      return Math.round((sum + amount) * 100) / 100;
    }, 0);
  
  const purchasesTotal = Math.abs(wallet.transactions
    .filter(tx => tx.type === 'purchase_debit' && typeof tx.amount === 'number' && !isNaN(tx.amount))
    .reduce((sum, tx) => {
      const amount = typeof tx.amount === 'number' ? Math.abs(tx.amount) : 0;
      return Math.round((sum + amount) * 100) / 100;
    }, 0));

  // Calculate average with safe division
  const validTransactions = wallet.transactions.filter(
    tx => typeof tx.amount === 'number' && !isNaN(tx.amount)
  );
  const avgTransaction = validTransactions.length > 0
    ? Math.round((validTransactions.reduce((sum, tx) => {
        const amount = typeof tx.amount === 'number' ? Math.abs(tx.amount) : 0;
        return sum + amount;
      }, 0) / validTransactions.length) * 100) / 100
    : 0;

  return {
    totalEarned,
    totalSpent,
    netBalance: totalEarned - totalSpent,
    salesCount,
    purchaseCount,
    grantCount,
    salesTotal,
    purchasesTotal,
    avgTransaction,
    totalTransactions: wallet.transactions.length,
  };
};

/**
 * Create wallet load saga
 */
export const createLoadWalletSaga = (metadata?: Record<string, unknown>): WalletSaga => {
  return WalletSagaBuilder
    .create('load', metadata)
    .addStep({
      name: 'fetchWallet',
      execute: async (input: any) => {
        // Get security context from metadata (passed from actionExecutor)
        // Use centralized SecurityService to get all security headers
        const securityContext = input?.metadata?.securityContext;
        const headers = securityContext 
          ? SecurityService.getSecurityHeaders(securityContext)
          : {};

        return await apiGet<WalletSummary>('/api/v1/marketplace/seller/wallet', {
          headers,
        });
      },
      retry: {
        maxAttempts: 3,
        backoffMs: 500,
      },
    })
    .build();
};

/**
 * Create wallet claim saga
 */
export const createClaimCreditsSaga = (metadata?: Record<string, unknown>): WalletSaga => {
  return WalletSagaBuilder
    .create('claim', metadata)
    .addStep({
      name: 'claimCredits',
      execute: async (input: any) => {
        // Get security context from metadata (passed from actionExecutor)
        // Use centralized SecurityService to get all security headers
        const securityContext = input?.metadata?.securityContext;
        const headers = securityContext 
          ? SecurityService.getSecurityHeaders(securityContext)
          : {};

        return await apiPost<WalletSummary>('/api/v1/marketplace/seller/credits/claim', undefined, {
          headers,
        });
      },
      retry: {
        maxAttempts: 3,
        backoffMs: 1000,
      },
    })
    .build();
};

