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
// Security
// ============================================

export {
  rateLimiter,
  operationLockManager,
  auditLogger,
  SecurityMiddleware,
  InputValidator,
  generateNonce,
  generateIdempotencyKey,
  createSecureRequestMetadata,
  validateRequestMetadata,
  validateWalletResponse,
  sanitizeErrorMessage,
  DEFAULT_RATE_LIMITS,
  REQUEST_EXPIRATION_MS,
  OPERATION_LOCK_TIMEOUT_MS,
  MAX_REQUEST_SIZE_BYTES,
  // Advanced Security
  generateHMACSignature,
  verifyHMACSignature,
  generateClientFingerprint,
  ipRateLimiter,
  sessionManager,
  anomalyDetector,
  eventCorrelator,
  PermissionChecker,
  validateSecurityHeaders,
  type SecurityContext,
  type SecureRequestMetadata,
  type RateLimitConfig,
  type AuditLogEntry,
  type UserRole,
  type AnomalyDetectionResult,
  type SecurityEvent,
  type SessionInfo,
  type SecurityHeaders,
  IP_RATE_LIMIT_CONFIG,
  SESSION_TIMEOUT_MS,
  ANOMALY_THRESHOLDS,
  EVENT_CORRELATION_WINDOW_MS,
} from './security';

