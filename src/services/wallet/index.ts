/**
 * Wallet Module - Public API
 * 
 * Centralized export point for all wallet functionality.
 * Provides a clean, consistent API for wallet operations.
 * 
 * This module exports:
 * - Store: Centralized state management
 * - Actions: Unified action creators
 * - Types: Type definitions
 * - Errors: Error handling
 * - Utils: Helper functions
 * 
 * Industry Best Practices:
 * - Single entry point
 * - Clear API surface
 * - Organized exports
 * - Type safety
 */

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
// Actions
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
// Action Executor
// ============================================

export {
  executeWalletAction,
  createWalletAction,
  type ActionExecutorOptions,
} from './actionExecutor';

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
// Service Functions
// ============================================

export {
  getWalletSummary,
  claimDailyCredits,
  calculateClaimEligibility,
  calculateWalletStats,
  createLoadWalletSaga,
  createClaimCreditsSaga,
} from './walletService';

// ============================================
// Transaction Service
// ============================================

export {
  executeTransaction,
  createTransactionSaga,
  createPurchaseRequest,
  createSaleRequest,
  createRefundRequest,
  createGrantRequest,
  compensateTransaction,
  type TransactionRequest,
  type TransactionResult,
  type TransactionOperation,
} from './transactionService';

// ============================================
// Transaction Actions
// ============================================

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
// Transaction Manager (Recommended)
// ============================================

export {
  TransactionManager,
  transactionManager,
  executeTransaction as executeTransactionWithManager,
  purchaseCredits,
  sellCredits,
  refundTransaction,
  grantCredits,
  type TransactionManagerOptions,
} from './transactionManager';

// ============================================
// Transaction Configuration
// ============================================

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
// Saga
// ============================================

export {
  WalletSaga,
  WalletSagaBuilder,
  SagaStatus,
  type SagaStep,
  type SagaContext,
  type SagaExecutionResult,
} from './walletSaga';

// ============================================
// Transaction State Machine
// ============================================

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

