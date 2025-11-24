/**
 * Credits Domain
 * 
 * Single Source of Truth for all credit operations
 * 
 * This domain provides:
 * - Credit balance management
 * - Transaction recording and history
 * - Wallet management
 * - Daily credit claims
 * - High-level operations facade
 */

export * from './services/creditService';
export * from './services/transactionService';
export * from './services/walletService';
export * from './services/creditOperations';
export * from './services/purchaseOperations';
export * from './services/operationValidator';
export * from './services/batchOperations';
export * from './services/idempotencyService';
export * from './services/operationBuilder';
export * from './services/operationPolicies';
export * from './services/operationHooks';
export * from './types';
export * from './constants';
export * from './dto';
export * from './validators';
export { withTransaction, withReadOnlyTransaction } from './utils/transactionHelpers';
export { createOperation } from './services/operationBuilder';
export { createInsufficientCreditsError, createValidationError, createOperationError } from './utils/errorContext';
export type { DatabaseTransactionOptions } from './utils/transactionHelpers';
export type { ErrorContext } from './utils/errorContext';

export { default as creditRoutes } from './routes';

