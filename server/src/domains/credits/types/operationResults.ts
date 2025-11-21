/**
 * Operation Result Types
 * Enhanced result types with operation metadata for better observability
 */

import type { CreditWallet, CreditTransaction } from './index';

/**
 * Base operation result with metadata
 */
export interface OperationResult<T> {
  success: boolean;
  data: T;
  metadata: OperationMetadata;
}

/**
 * Operation metadata for tracking and auditing
 */
export interface OperationMetadata {
  operationId: string;
  operationType: string;
  timestamp: Date;
  durationMs?: number;
  affectedUsers: string[];
  transactionIds?: string[];
}

/**
 * Purchase operation result
 */
export interface PurchaseOperationResult {
  buyerWallet: CreditWallet;
  sellerWallet: CreditWallet;
  buyerTransactionId: string;
  sellerTransactionId: string;
  amount: number;
  listingId?: string;
}

/**
 * Refund operation result
 */
export interface RefundOperationResult {
  fromWallet: CreditWallet;
  toWallet: CreditWallet;
  fromTransactionId: string;
  toTransactionId: string;
  amount: number;
  originalTransactionId?: string;
}

/**
 * Transfer operation result
 */
export interface TransferOperationResult {
  fromWallet: CreditWallet;
  toWallet: CreditWallet;
  fromTransactionId: string;
  toTransactionId: string;
  amount: number;
}

/**
 * Grant operation result
 */
export interface GrantOperationResult {
  wallet: CreditWallet;
  transactionId: string;
  amount: number;
}

/**
 * Batch operation result
 */
export interface BatchOperationResult {
  successful: Array<{
    operationId: string;
    result: any;
  }>;
  failed: Array<{
    operationId: string;
    error: string;
  }>;
  total: number;
  successCount: number;
  failureCount: number;
}

