/**
 * Transaction Error Types
 * 
 * Comprehensive error types for marketplace transactions.
 * Provides clear error categorization and context.
 */

import { BadRequestError, NotFoundError, InternalServerError } from '../../../shared/errors';

// ============================================
// Base Transaction Error
// ============================================

export class TransactionError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly context?: Record<string, any>
  ) {
    super(message);
    this.name = 'TransactionError';
  }
}

// ============================================
// Validation Errors
// ============================================

export class PurchaseValidationError extends BadRequestError {
  constructor(
    public readonly errors: string[],
    public readonly listingId?: string,
    public readonly buyerId?: string
  ) {
    super(`Purchase validation failed: ${errors.join('; ')}`);
    this.name = 'PurchaseValidationError';
  }
}

export class InsufficientCreditsError extends BadRequestError {
  constructor(
    public readonly required: number,
    public readonly available: number,
    public readonly userId: string
  ) {
    super(`Insufficient credits: required ${required}, available ${available}`);
    this.name = 'InsufficientCreditsError';
  }
}

export class ListingNotAvailableError extends BadRequestError {
  constructor(
    public readonly listingId: string,
    public readonly reason: string
  ) {
    super(`Listing not available: ${reason}`);
    this.name = 'ListingNotAvailableError';
  }
}

// ============================================
// Transaction Execution Errors
// ============================================

export class TransactionExecutionError extends InternalServerError {
  constructor(
    message: string,
    public readonly operation: string,
    public readonly context?: Record<string, any>
  ) {
    super(message);
    this.name = 'TransactionExecutionError';
  }
}

export class DuplicatePurchaseError extends BadRequestError {
  constructor(
    public readonly listingId: string,
    public readonly buyerId: string
  ) {
    super('You have already purchased this listing');
    this.name = 'DuplicatePurchaseError';
  }
}

// ============================================
// Error Factory Functions
// ============================================

export const TransactionErrors = {
  /**
   * Create purchase validation error
   */
  purchaseValidation: (errors: string[], listingId?: string, buyerId?: string) =>
    new PurchaseValidationError(errors, listingId, buyerId),

  /**
   * Create insufficient credits error
   */
  insufficientCredits: (required: number, available: number, userId: string) =>
    new InsufficientCreditsError(required, available, userId),

  /**
   * Create listing not available error
   */
  listingNotAvailable: (listingId: string, reason: string) =>
    new ListingNotAvailableError(listingId, reason),

  /**
   * Create duplicate purchase error
   */
  duplicatePurchase: (listingId: string, buyerId: string) =>
    new DuplicatePurchaseError(listingId, buyerId),

  /**
   * Create transaction execution error
   */
  executionError: (message: string, operation: string, context?: Record<string, any>) =>
    new TransactionExecutionError(message, operation, context),
};

