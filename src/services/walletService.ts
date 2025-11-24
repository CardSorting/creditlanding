/**
 * Shared Wallet Service (Legacy Export)
 * 
 * Re-exports from centralized wallet service for backward compatibility.
 * All new code should import directly from './wallet/walletService' and related modules.
 * 
 * @deprecated Use './wallet/walletService' instead
 */

// Re-export types and functions from centralized wallet service
export type {
  CreditTransaction,
  BasePurchase,
  WalletSummary,
  WalletStatus,
  WalletOperation,
  ClaimEligibility,
  WalletStats,
} from './wallet/types';

export {
  getWalletSummary,
  claimDailyCredits,
  calculateClaimEligibility,
  calculateWalletStats,
  createLoadWalletSaga,
  createClaimCreditsSaga,
} from './wallet/walletService';

// Re-export errors for convenience
export {
  WalletError,
  WalletErrorFactory,
  WalletErrorCode,
} from './wallet/errors';
