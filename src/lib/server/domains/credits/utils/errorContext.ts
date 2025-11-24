/**
 * Error Context Utilities
 * Enhanced error messages with context for better debugging
 */

import { BadRequestError, InternalServerError } from '../../../shared/errors';

export interface ErrorContext {
  operation: string;
  userId?: string;
  amount?: number;
  counterpartyId?: string;
  listingId?: string;
  balance?: number;
  required?: number;
  [key: string]: any;
}

/**
 * Create enhanced error with context
 */
export class CreditOperationError extends BadRequestError {
  constructor(
    message: string,
    public context: ErrorContext
  ) {
    super(message);
    this.name = 'CreditOperationError';
  }

  /**
   * Get formatted error message with context
   */
  getFormattedMessage(): string {
    const parts = [this.message];
    
    if (this.context.balance !== undefined && this.context.required !== undefined) {
      parts.push(`Balance: ${this.context.balance}, Required: ${this.context.required}`);
    }
    
    if (this.context.userId) {
      parts.push(`User: ${this.context.userId}`);
    }
    
    if (this.context.operation) {
      parts.push(`Operation: ${this.context.operation}`);
    }

    return parts.join(' | ');
  }
}

/**
 * Create insufficient credits error with context
 */
export function createInsufficientCreditsError(
  userId: string,
  balance: number,
  required: number,
  operation: string = 'operation'
): CreditOperationError {
  return new CreditOperationError(
    `Insufficient credits for ${operation}`,
    {
      operation,
      userId,
      balance,
      required,
      shortfall: required - balance,
    }
  );
}

/**
 * Create validation error with context
 */
export function createValidationError(
  message: string,
  context: ErrorContext
): CreditOperationError {
  return new CreditOperationError(message, context);
}

/**
 * Create operation error with context
 */
export function createOperationError(
  message: string,
  context: ErrorContext
): CreditOperationError {
  return new CreditOperationError(message, context);
}

