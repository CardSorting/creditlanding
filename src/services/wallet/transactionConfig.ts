/**
 * Transaction Configuration Registry
 * 
 * Single source of truth for transaction operation configurations.
 * Centralizes API endpoints, payload mapping, and validation rules.
 * 
 * Industry Best Practices:
 * - Configuration as code
 * - Single source of truth
 * - DRY principles
 * - Type-safe configuration
 * - Easy to extend
 */

import type { TransactionRequest } from './transactionService';

// ============================================
// Transaction Configuration Types
// ============================================

/**
 * Transaction operation configuration
 */
export interface TransactionConfig {
  /** API endpoint for the transaction */
  endpoint: string;
  
  /** HTTP method */
  method: 'POST' | 'PUT' | 'PATCH';
  
  /** Function to build request payload from transaction request */
  buildPayload: (request: TransactionRequest) => Record<string, unknown>;
  
  /** Validation rules for the transaction */
  validation: {
    requiredFields: Array<keyof TransactionRequest>;
    amountValidator?: (amount: number) => boolean;
  };
  
  /** Transaction type mapping */
  transactionType: 'purchase_debit' | 'sale_credit' | 'credit_grant' | 'refund';
  
  /** Whether this operation requires balance check */
  requiresBalanceCheck: boolean;
  
  /** Default description template */
  descriptionTemplate: (request: TransactionRequest) => string;
}

// ============================================
// Transaction Configuration Registry
// ============================================

/**
 * Transaction configuration registry
 * Single source of truth for all transaction operation configurations
 */
export const TRANSACTION_CONFIG: Record<string, TransactionConfig> = {
  purchase: {
    endpoint: '/api/v1/marketplace/purchases',
    method: 'POST',
    buildPayload: (request) => ({
      listing_id: request.listingId,
      credits_spent: request.amount,
      description: request.description,
    }),
    validation: {
      requiredFields: ['operation', 'amount', 'listingId'],
      amountValidator: (amount) => amount > 0,
    },
    transactionType: 'purchase_debit',
    requiresBalanceCheck: true,
    descriptionTemplate: (request) => 
      request.description || `Purchase listing ${request.listingId}`,
  },
  
  sale: {
    endpoint: '/api/v1/marketplace/sales',
    method: 'POST',
    buildPayload: (request) => ({
      listing_id: request.listingId,
      credits_earned: request.amount,
      buyer_id: request.counterpartyId,
      description: request.description,
    }),
    validation: {
      requiredFields: ['operation', 'amount', 'listingId', 'counterpartyId'],
      amountValidator: (amount) => amount > 0,
    },
    transactionType: 'sale_credit',
    requiresBalanceCheck: false,
    descriptionTemplate: (request) => 
      request.description || `Sale of listing ${request.listingId}`,
  },
  
  refund: {
    endpoint: '/api/v1/marketplace/refunds',
    method: 'POST',
    buildPayload: (request) => ({
      transaction_id: request.metadata?.transactionId as string,
      amount: request.amount,
      description: request.description,
    }),
    validation: {
      requiredFields: ['operation', 'amount'],
      amountValidator: (amount) => amount > 0,
    },
    transactionType: 'refund',
    requiresBalanceCheck: false,
    descriptionTemplate: (request) => 
      request.description || `Refund for transaction ${request.metadata?.transactionId}`,
  },
  
  grant: {
    endpoint: '/api/v1/marketplace/seller/credits/grant',
    method: 'POST',
    buildPayload: (request) => ({
      amount: request.amount,
      description: request.description,
    }),
    validation: {
      requiredFields: ['operation', 'amount'],
      amountValidator: (amount) => amount > 0,
    },
    transactionType: 'credit_grant',
    requiresBalanceCheck: false,
    descriptionTemplate: (request) => 
      request.description || `Credit grant of ${request.amount}`,
  },
};

// ============================================
// Configuration Helpers
// ============================================

/**
 * Get transaction configuration for an operation
 */
export function getTransactionConfig(operation: string): TransactionConfig {
  const config = TRANSACTION_CONFIG[operation];
  if (!config) {
    throw new Error(`No configuration found for transaction operation: ${operation}`);
  }
  return config;
}

/**
 * Validate transaction request against configuration
 */
export function validateTransactionConfig(
  request: TransactionRequest,
  config: TransactionConfig
): { valid: boolean; error?: string } {
  // Check required fields
  for (const field of config.validation.requiredFields) {
    if (!request[field]) {
      return {
        valid: false,
        error: `Required field missing: ${field}`,
      };
    }
  }

  // Validate amount
  if (config.validation.amountValidator) {
    if (!config.validation.amountValidator(request.amount)) {
      return {
        valid: false,
        error: `Invalid amount: ${request.amount}`,
      };
    }
  }

  return { valid: true };
}

/**
 * Build API payload from transaction request using configuration
 */
export function buildTransactionPayload(
  request: TransactionRequest
): Record<string, unknown> {
  const config = getTransactionConfig(request.operation);
  return config.buildPayload(request);
}

/**
 * Get API endpoint for transaction operation
 */
export function getTransactionEndpoint(operation: string): string {
  const config = getTransactionConfig(operation);
  return config.endpoint;
}

/**
 * Check if transaction requires balance check
 */
export function requiresBalanceCheck(operation: string): boolean {
  const config = getTransactionConfig(operation);
  return config.requiresBalanceCheck;
}

