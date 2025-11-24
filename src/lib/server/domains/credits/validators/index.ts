/**
 * Validators for Credits Domain
 */

import { BadRequestError } from '../../../shared/errors';

/**
 * Validate credit amount (delta)
 * 
 * FIXED: Added range validation to prevent overflow and invalid amounts
 */
export function validateCreditAmount(amount: number): void {
  if (typeof amount !== 'number' || isNaN(amount) || !isFinite(amount)) {
    throw new BadRequestError('Credit amount must be a valid number');
  }

  if (!Number.isInteger(amount)) {
    throw new BadRequestError('Credit amount must be an integer');
  }

  if (amount === 0) {
    throw new BadRequestError('Amount must be non-zero');
  }

  // Prevent extremely large amounts that could cause overflow
  const MAX_AMOUNT = 1_000_000_000; // 1 billion credits
  const MIN_AMOUNT = -1_000_000_000; // -1 billion credits
  
  if (amount > MAX_AMOUNT || amount < MIN_AMOUNT) {
    throw new BadRequestError(`Credit amount must be between ${MIN_AMOUNT} and ${MAX_AMOUNT}`);
  }
}

/**
 * Validate transaction amount
 */
export function validateTransactionAmount(amount: number): void {
  validateCreditAmount(amount);
}

/**
 * Validate user ID
 */
export function validateUserId(userId: string): void {
  if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
    throw new BadRequestError('User ID is required');
  }
}

