/**
 * Validators for Drop Operations
 * Centralized validation logic for drop system
 */

import { BadRequestError } from '../../../shared/errors';
import { DROP_SCHEDULING, DROP_STOCK, PRICE } from '../constants';
import { DropConfig } from '../types';

/**
 * Validate drop configuration
 */
export function validateDropConfig(config: DropConfig): void {
  const now = new Date();
  const startTime = config.dropStartTime;

  // Start time must be in the future
  if (startTime <= now) {
    throw new BadRequestError('Drop start time must be in the future');
  }

  // Minimum advance notice (1 hour)
  const timeUntilStart = startTime.getTime() - now.getTime();
  if (timeUntilStart < DROP_SCHEDULING.MIN_ADVANCE_MS) {
    throw new BadRequestError(
      `Drop must be scheduled at least 1 hour in advance. Earliest available: ${new Date(now.getTime() + DROP_SCHEDULING.MIN_ADVANCE_MS).toISOString()}`
    );
  }

  // Maximum advance notice (90 days)
  if (timeUntilStart > DROP_SCHEDULING.MAX_ADVANCE_MS) {
    throw new BadRequestError('Drop cannot be scheduled more than 90 days in advance');
  }

  // End time validation
  if (config.dropEndTime) {
    if (config.dropEndTime <= startTime) {
      throw new BadRequestError('Drop end time must be after start time');
    }
  }

  // Stock limit validation
  if (!config.stockLimit || config.stockLimit < DROP_STOCK.MIN_LIMIT) {
    throw new BadRequestError(`Stock limit is required for drops (minimum ${DROP_STOCK.MIN_LIMIT})`);
  }

  if (config.stockLimit > DROP_STOCK.MAX_LIMIT) {
    throw new BadRequestError(`Stock limit cannot exceed ${DROP_STOCK.MAX_LIMIT} units`);
  }
}

/**
 * Validate price for secondary market listings
 */
export function validatePrice(price: number): void {
  if (price <= 0) {
    throw new BadRequestError(`Price must be greater than ${PRICE.MIN_PRICE}`);
  }
}

/**
 * Validate pagination options
 */
export function validatePagination(options?: { limit?: number; offset?: number }): {
  limit: number;
  offset: number;
} {
  const limit = Math.min(options?.limit || 20, 100);
  const offset = Math.max(options?.offset || 0, 0);
  
  return { limit, offset };
}

/**
 * Validate user ID format
 */
export function validateUserId(userId: string): void {
  if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
    throw new BadRequestError('User ID is required');
  }
}

/**
 * Validate token ID format
 */
export function validateTokenId(tokenId: string): void {
  if (!tokenId || typeof tokenId !== 'string' || tokenId.trim().length === 0) {
    throw new BadRequestError('Token ID is required');
  }
}

