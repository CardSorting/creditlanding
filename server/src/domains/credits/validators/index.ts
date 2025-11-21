/**
 * Validators for Credits Domain
 */

import { BadRequestError } from '../../../shared/errors';

/**
 * Validate credit amount (delta)
 */
export function validateCreditAmount(amount: number): void {
  if (!Number.isInteger(amount)) {
    throw new BadRequestError('Credit amount must be an integer');
  }

  if (amount === 0) {
    throw new BadRequestError('Amount must be non-zero');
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

