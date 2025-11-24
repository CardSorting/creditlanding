/**
 * Validation Utilities for Marketplace
 * Centralized validation logic
 */

import { BadRequestError } from '../../../shared/errors';
import { PRICE, ERROR_MESSAGES } from '../constants';

/**
 * Validate listing price
 */
export function validatePrice(priceCredits: number): void {
  if (!Number.isInteger(priceCredits)) {
    throw new BadRequestError('Price must be an integer');
  }
  
  if (priceCredits < PRICE.MIN_LISTING_PRICE) {
    throw new BadRequestError(`Price must be at least ${PRICE.MIN_LISTING_PRICE} credits`);
  }
  
  if (priceCredits > PRICE.MAX_LISTING_PRICE) {
    throw new BadRequestError(`Price cannot exceed ${PRICE.MAX_LISTING_PRICE} credits`);
  }
}

/**
 * Validate stock limit
 */
export function validateStockLimit(stockLimit: number | null | undefined): void {
  if (stockLimit !== undefined && stockLimit !== null) {
    if (!Number.isInteger(stockLimit)) {
      throw new BadRequestError('Stock limit must be an integer');
    }
    if (stockLimit < 1) {
      throw new BadRequestError('Stock limit must be at least 1');
    }
  }
}

/**
 * Validate required fields for listing creation
 */
export function validateListingCreation(input: {
  designSetId?: string;
  title?: string;
  priceCredits?: number;
}): void {
  if (!input.designSetId || !input.title || input.priceCredits === undefined) {
    throw new BadRequestError(ERROR_MESSAGES.REQUIRED_FIELDS_MISSING);
  }
  
  if (input.priceCredits !== undefined) {
    validatePrice(input.priceCredits);
  }
}

/**
 * Validate seller ID
 */
export function validateSellerId(sellerId: string | null | undefined): void {
  if (!sellerId) {
    throw new BadRequestError(ERROR_MESSAGES.SELLER_ID_REQUIRED);
  }
}

/**
 * Validate credit amount
 */
export function validateCreditAmount(amount: number): void {
  if (!Number.isInteger(amount)) {
    throw new BadRequestError(ERROR_MESSAGES.INVALID_CREDIT_DELTA);
  }
  
  if (amount === 0) {
    throw new BadRequestError(ERROR_MESSAGES.ZERO_AMOUNT);
  }
}

/**
 * Validate transaction amount
 */
export function validateTransactionAmount(amount: number): void {
  if (!Number.isInteger(amount)) {
    throw new BadRequestError(ERROR_MESSAGES.TRANSACTION_AMOUNT_MUST_BE_INTEGER);
  }
  
  if (amount === 0) {
    throw new BadRequestError(ERROR_MESSAGES.TRANSACTION_AMOUNT_MUST_BE_NON_ZERO);
  }
}

/**
 * Validate pagination parameters
 */
export function validatePagination(
  limit?: number,
  offset?: number,
  maxLimit: number = 100
): { limit: number; offset: number } {
  const normalizedLimit = limit && limit > 0 
    ? Math.min(limit, maxLimit) 
    : 20;
  
  const normalizedOffset = offset && offset >= 0 
    ? offset 
    : 0;
  
  return { limit: normalizedLimit, offset: normalizedOffset };
}

