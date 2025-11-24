/**
 * Wallet Module - Modern Public API
 * 
 * Centralized export point for all wallet functionality.
 * Provides a clean, consistent, modern API for wallet operations.
 * 
 * RECOMMENDED USAGE:
 * ```typescript
 * import { transact, purchase, sell } from '@/services/wallet';
 * 
 * // Simplest possible API
 * await purchase('listing123', 100);
 * ```
 * 
 * This module exports:
 * - Facade: Simplified transaction API (RECOMMENDED)
 * - Orchestrator: Full transaction orchestration
 * - Store: Centralized state management
 * - Types: Type definitions
 * - Errors: Error handling
 * - Utils: Helper functions
 * 
 * Industry Best Practices:
 * - Single entry point
 * - Clear API surface
 * - Organized exports
 * - Type safety
 * - Modern patterns only
 */

// ============================================
// Transaction Facade (RECOMMENDED - Simplest API)
// ============================================

/**
 * RECOMMENDED: Use these simplified functions for all transaction operations.
 * They provide the cleanest, simplest API with automatic orchestration.
 */
export {
  transact,
  purchase,
  sell,
  refund,
  grant,
  transactBatch,
  getHealth,
  getQueue,
} from './transactionFacade';

// ============================================
// Transaction Orchestrator (Full Control)
// ============================================

/**
 * Use Transaction Orchestrator when you need full control over the transaction flow.
 * For most cases, use the Facade API above.
 */
export {
  TransactionOrchestrator,
  transactionOrchestrator,
  executeTransactionWithOrchestration,
  executeBatchWithOrchestration,
  type TransactionOrchestratorOptions,
  type TransactionContext,
} from './transactionOrchestrator';

// ============================================
// Store & State Management
// ============================================

export {
  walletStore,
  getWalletStoreState,
  getWalletStoreActions,
  getWalletStore,
  subscribeToWalletStore,
  type WalletStoreState,
  type WalletStoreActions,
  type WalletStore,
  type WalletStoreSubscriber,
  type StoreMiddleware,
  type StoreMiddlewareContext,
} from './store';

// ============================================
// Wallet Actions (Internal Use)
// ============================================

export {
  loadWalletAction,
  refreshWalletAction,
  claimCreditsAction,
  resetWalletAction,
  executeWalletActions,
  type WalletActionResult,
  type WalletActionOptions,
} from './actions';

// ============================================
// Selectors
// ============================================

export {
  selectWallet,
  selectBalance,
  selectStatus,
  selectError,
  selectClaimEligibility,
  selectStats,
  selectTransactions,
  selectIsLoading,
  selectIsRefreshing,
  selectIsClaiming,
  selectHasError,
  selectIsIdle,
  selectIsSuccess,
  selectCanClaim,
  selectHoursUntilNextClaim,
  selectNextClaimTime,
  selectRecentTransactions,
  selectTransactionsByType,
  selectTotalEarned,
  selectTotalSpent,
  selectNetBalance,
  selectTransactionCount,
  selectHasSufficientBalance,
  useWalletSelector,
  clearSelectorCache,
} from './selectors';

// ============================================
// Types
// ============================================

export type {
  WalletSummary,
  CreditTransaction,
  BasePurchase,
  WalletStatus,
  WalletOperation,
  ClaimEligibility,
  WalletStats,
} from './types';

// ============================================
// Errors
// ============================================

export {
  WalletError,
  WalletErrorFactory,
  WalletErrorCode,
  type WalletErrorDetails,
} from './errors';

// ============================================
// Error Utils
// ============================================

export {
  isWalletError,
  isApiError,
  isError,
  isRetryableError,
  isNetworkError,
  isAuthError,
  isValidationError,
  isRateLimitError,
  getErrorMessage,
  getErrorCode,
  getStatusCode,
  getErrorContext,
  categorizeError,
  handleWalletError,
  shouldShowErrorToUser,
  ErrorCategory,
} from './errorUtils';

// ============================================
// Service Functions (Internal Use)
// ============================================

/**
 * Internal service functions - used by orchestrator and actions.
 * Most code should use the Facade or Orchestrator APIs instead.
 */
export {
  getWalletSummary,
  claimDailyCredits,
  calculateClaimEligibility,
  calculateWalletStats,
  createLoadWalletSaga,
  createClaimCreditsSaga,
} from './walletService';

// ============================================
// Transaction Types
// ============================================

export type {
  TransactionRequest,
  TransactionResult,
  TransactionOperation,
} from './transactionService';

// ============================================
// Transaction Actions (Orchestrator-Based)
// ============================================

/**
 * Transaction actions using Transaction Orchestrator.
 * These provide a consistent API while using the orchestrator internally.
 * For the simplest API, use the Facade functions above.
 */
export {
  executeTransactionAction,
  purchaseAction,
  saleAction,
  refundAction,
  grantAction,
  executeBatchTransactions,
  getTransactionState,
  isTransactionProcessing,
  getCurrentTransaction,
  getPendingTransactions,
  clearTransactionState,
  type TransactionActionOptions,
} from './transactionActions';

// ============================================
// Transaction Configuration (Internal)
// ============================================

/**
 * Transaction configuration registry - used internally by orchestrator.
 * Most code should not need to access this directly.
 */
export {
  TRANSACTION_CONFIG,
  getTransactionConfig,
  validateTransactionConfig,
  buildTransactionPayload,
  getTransactionEndpoint,
  requiresBalanceCheck,
  type TransactionConfig,
} from './transactionConfig';

// ============================================
// Transaction Analytics
// ============================================

export {
  calculateTransactionAnalytics,
  detectTransactionPatterns,
  getTransactionHealth,
  type TransactionAnalytics,
  type TransactionPattern,
} from './transactionAnalytics';

// ============================================
// Transaction Queue
// ============================================

export {
  transactionQueue,
  queueTransaction,
  getQueuedTransaction,
  cancelQueuedTransaction,
  getQueueStats,
  clearCompletedTransactions,
  type QueuedTransaction,
  type QueueStats,
} from './transactionQueue';

// ============================================
// Transaction Batch
// ============================================

export {
  executeBatch,
  executeBatchWithRetry,
  type BatchTransactionRequest,
  type BatchResult,
} from './transactionBatch';

// ============================================
// Transaction Validation Engine
// ============================================

/**
 * Validation engine for custom validation rules.
 * Used automatically by orchestrator, but can be used directly if needed.
 */
export {
  validationEngine,
  validateTransaction,
  registerValidationRule,
  unregisterValidationRule,
  getValidationRules,
  BUILT_IN_RULES,
  type ValidationRule,
  type ValidationContext,
  type ValidationResult,
} from './transactionValidation';

// ============================================
// Saga (Internal Use)
// ============================================

/**
 * Saga pattern implementation - used internally by orchestrator.
 * Most code should not need to access this directly.
 */
export {
  WalletSaga,
  WalletSagaBuilder,
  SagaStatus,
  type SagaStep,
  type SagaContext,
  type SagaExecutionResult,
} from './walletSaga';

// ============================================
// Transaction State Machine (Internal Use)
// ============================================

/**
 * Transaction state machine - used internally for state management.
 * Most code should not need to access this directly.
 */
export {
  TransactionStateMachine,
  createTransactionStateMachine,
  TransactionState,
  type TransactionStateContext,
} from './transactionStateMachine';

// ============================================
// Utilities
// ============================================

export {
  formatBalance,
  formatBalanceWithCredits,
  hasSufficientBalance,
  calculateTotalFromTransactions,
  getRecentTransactions,
  filterTransactionsByType,
  getTransactionsInRange,
  groupTransactionsByDate,
  calculateTransactionStats,
  isValidCreditAmount,
  formatTransactionDate,
} from './utils';

// ============================================
// Security (Single Source of Truth)
// ============================================

/**
 * Centralized Security Service
 * 
 * Single source of truth for all wallet security operations.
 * 
 * This is the ONLY public API for security. All security features
 * are accessed through SecurityService methods:
 * 
 * - validateOperation() - Validate and prepare security context
 * - getSecurityHeaders() - Get security headers for API requests
 * - releaseOperation() - Release operation lock
 * - logOperationCompletion() - Log operation completion
 * - getSecurityStatus() - Get security status for monitoring
 * - validateResponse() - Validate response structure
 * - sanitizeError() - Sanitize error messages
 * 
 * Internal security implementations (security.ts, securityAdvanced.ts)
 * are private and should not be imported directly.
 */
export {
  SecurityService,
  type OperationSecurityContext,
  type SecurityValidationResult,
  type SecurityStatus,
} from './securityService';

// Note: Internal security implementations (security.ts, securityAdvanced.ts)
// are private implementation details. Use SecurityService instead.

