/**
 * Centralized Transaction Error Factory
 * 
 * Single Source of Truth for transaction-related errors.
 * Provides consistent error creation and handling patterns.
 * 
 * Industry Best Practices:
 * - Centralized error definitions
 * - Consistent error messages
 * - Type-safe error creation
 * - Clear error context
 */

import { BadRequestError, InternalServerError, NotFoundError } from '../../../shared/errors';
import { ERROR_MESSAGES } from '../constants';

// ============================================
// Error Factory
// ============================================

/**
 * Centralized error factory for transaction operations
 * Provides consistent error creation with proper context
 */
export class TransactionErrorFactory {
  /**
   * Create validation error with multiple messages
   */
  static createValidationError(errors: string[]): BadRequestError {
    const message = errors.length === 1
      ? `Purchase validation failed: ${errors[0]}`
      : `Purchase validation failed: ${errors.join('; ')}`;
    
    return new BadRequestError(message);
  }

  /**
   * Create listing not found error
   */
  static createListingNotFoundError(listingId?: string): NotFoundError {
    return new NotFoundError(
      listingId 
        ? `${ERROR_MESSAGES.LISTING_NOT_FOUND} (ID: ${listingId})`
        : ERROR_MESSAGES.LISTING_NOT_FOUND
    );
  }

  /**
   * Create insufficient credits error
   */
  static createInsufficientCreditsError(
    balance: number,
    required: number
  ): BadRequestError {
    return new BadRequestError(
      `${ERROR_MESSAGES.INSUFFICIENT_CREDITS} (Balance: ${balance}, Required: ${required})`
    );
  }

  /**
   * Create already purchased error
   */
  static createAlreadyPurchasedError(): BadRequestError {
    return new BadRequestError(ERROR_MESSAGES.ALREADY_PURCHASED);
  }

  /**
   * Create out of stock error
   */
  static createOutOfStockError(): BadRequestError {
    return new BadRequestError(ERROR_MESSAGES.OUT_OF_STOCK);
  }

  /**
   * Create self-purchase error
   */
  static createSelfPurchaseError(): BadRequestError {
    return new BadRequestError(ERROR_MESSAGES.CANNOT_PURCHASE_OWN_LISTING);
  }

  /**
   * Create listing not active error
   */
  static createListingNotActiveError(status?: string): BadRequestError {
    return new BadRequestError(
      status
        ? `${ERROR_MESSAGES.LISTING_NOT_ACTIVE} (Status: ${status})`
        : ERROR_MESSAGES.LISTING_NOT_ACTIVE
    );
  }

  /**
   * Create transaction record not found error
   */
  static createTransactionNotFoundError(transactionId?: string): InternalServerError {
    return new InternalServerError(
      transactionId
        ? `Transaction record not found (ID: ${transactionId})`
        : 'Transaction record not found'
    );
  }

  /**
   * Create purchase record creation error
   */
  static createPurchaseCreationError(): InternalServerError {
    return new InternalServerError('Failed to create purchase record');
  }

  /**
   * Create transaction processing error
   */
  static createTransactionProcessingError(
    step?: string,
    originalError?: Error
  ): InternalServerError {
    const message = step
      ? `Transaction processing failed at step: ${step}`
      : 'Transaction processing failed';
    
    const error = new InternalServerError(message);
    if (originalError) {
      error.cause = originalError;
    }
    
    return error;
  }

  /**
   * Create saga execution error
   */
  static createSagaExecutionError(
    sagaStatus: string,
    step?: string,
    compensationResults?: Map<string, any>
  ): InternalServerError {
    const message = step
      ? `Saga execution failed at step: ${step} (status: ${sagaStatus})`
      : `Saga execution failed (status: ${sagaStatus})`;
    
    const error = new InternalServerError(message);
    
    // Add compensation results to error context if available
    if (compensationResults) {
      const compensationInfo: Record<string, any> = {};
      compensationResults.forEach((result, stepName) => {
        compensationInfo[stepName] = result;
      });
      (error as any).compensationResults = compensationInfo;
    }
    
    return error;
  }

  /**
   * Create state validation error
   */
  static createStateValidationError(errors: string[]): InternalServerError {
    return new InternalServerError(
      `Transaction state validation failed: ${errors.join('; ')}`
    );
  }
}

