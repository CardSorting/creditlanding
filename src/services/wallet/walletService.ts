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
import { WalletErrorFactory, WalletError } from './errors';
import { WalletSaga, WalletSagaBuilder, SagaStatus } from './walletSaga';
import type { WalletSummary, WalletOperation, ClaimEligibility, WalletStats } from './types';
import { WalletOperationEnum } from './types';
import { createSecureRequestMetadata } from './security';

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

  const claimDate = new Date(lastClaim.created_at);
  const now = new Date();
  const hoursSinceClaim = (now.getTime() - claimDate.getTime()) / (1000 * 60 * 60);
  const hoursUntilNext = Math.max(0, 24 - hoursSinceClaim);
  
  const nextClaimTime = new Date(claimDate);
  nextClaimTime.setHours(nextClaimTime.getHours() + 24);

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

  const totalEarned = wallet.transactions
    .filter(tx => tx.amount > 0)
    .reduce((sum, tx) => sum + tx.amount, 0);
  
  const totalSpent = Math.abs(wallet.transactions
    .filter(tx => tx.amount < 0)
    .reduce((sum, tx) => sum + tx.amount, 0));
  
  const salesCount = wallet.transactions.filter(tx => tx.type === 'sale_credit').length;
  const purchaseCount = wallet.transactions.filter(tx => tx.type === 'purchase_debit').length;
  const grantCount = wallet.transactions.filter(tx => tx.type === 'credit_grant').length;
  
  const salesTotal = wallet.transactions
    .filter(tx => tx.type === 'sale_credit')
    .reduce((sum, tx) => sum + tx.amount, 0);
  
  const purchasesTotal = Math.abs(wallet.transactions
    .filter(tx => tx.type === 'purchase_debit')
    .reduce((sum, tx) => sum + tx.amount, 0));

  const avgTransaction = wallet.transactions.length > 0
    ? wallet.transactions.reduce((sum, tx) => sum + Math.abs(tx.amount), 0) / wallet.transactions.length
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
    .create(WalletOperationEnum.LOAD, metadata)
    .addStep({
      name: 'fetchWallet',
      execute: async (input: any) => {
        // Include security metadata in request headers if available
        const securityMetadata = input?.metadata?.securityMetadata;
        const headers: Record<string, string> = {};
        
        if (securityMetadata) {
          if (securityMetadata.idempotencyKey) {
            headers['X-Idempotency-Key'] = securityMetadata.idempotencyKey;
          }
          if (securityMetadata.nonce) {
            headers['X-Nonce'] = securityMetadata.nonce;
          }
          if (securityMetadata.timestamp) {
            headers['X-Timestamp'] = securityMetadata.timestamp.toString();
          }
        }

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
export const createClaimCreditsSaga = (): WalletSaga => {
  return WalletSagaBuilder
    .create(WalletOperationEnum.CLAIM)
    .addStep({
      name: 'claimCredits',
      execute: async (input: any) => {
        // Include security metadata in request headers if available
        const securityMetadata = input?.metadata?.securityMetadata;
        const headers: Record<string, string> = {};
        
        if (securityMetadata) {
          if (securityMetadata.idempotencyKey) {
            headers['X-Idempotency-Key'] = securityMetadata.idempotencyKey;
          }
          if (securityMetadata.nonce) {
            headers['X-Nonce'] = securityMetadata.nonce;
          }
          if (securityMetadata.timestamp) {
            headers['X-Timestamp'] = securityMetadata.timestamp.toString();
          }
        }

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

