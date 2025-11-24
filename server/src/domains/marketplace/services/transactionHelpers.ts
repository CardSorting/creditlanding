/**
 * Transaction Helpers
 * 
 * Centralized utility functions to reduce boilerplate and improve code clarity.
 * These helpers encapsulate common patterns used in transaction processing.
 * 
 * Industry Best Practices:
 * - Reusable query patterns
 * - Consistent error handling
 * - Type-safe operations
 * - DRY principles
 */

import { PoolClient } from 'pg';
import { BadRequestError, NotFoundError } from '../../../shared/errors';
import type { MarketplaceListing, MarketplacePurchase, CreditTransaction } from '../types';

// ============================================
// Query Helpers
// ============================================

/**
 * Fetch listing with lock for update
 */
export async function fetchListingWithLock(
  client: PoolClient,
  listingId: string
): Promise<MarketplaceListing> {
  const result = await client.query<MarketplaceListing>(
    `SELECT * FROM marketplace_listings WHERE id = $1 FOR UPDATE`,
    [listingId]
  );

  if (result.rows.length === 0) {
    throw new NotFoundError('Listing not found');
  }

  return result.rows[0];
}

/**
 * Check if purchase already exists
 */
export async function checkExistingPurchase(
  client: PoolClient,
  listingId: string,
  buyerId: string
): Promise<boolean> {
  const result = await client.query<{ exists: boolean }>(
    `SELECT EXISTS(
      SELECT 1 FROM design_set_purchases 
      WHERE listing_id = $1 AND buyer_id = $2
    ) as exists`,
    [listingId, buyerId]
  );

  return result.rows[0]?.exists ?? false;
}

/**
 * Fetch purchase by idempotency key
 */
export async function fetchPurchaseByIdempotencyKey(
  client: PoolClient,
  buyerId: string,
  idempotencyKey: string
): Promise<MarketplacePurchase | null> {
  const result = await client.query<MarketplacePurchase>(
    `SELECT * FROM design_set_purchases 
     WHERE buyer_id = $1 AND idempotency_key = $2
     LIMIT 1
     FOR SHARE`,
    [buyerId, idempotencyKey]
  );

  return result.rows[0] || null;
}

/**
 * Fetch transactions for a purchase
 * Reusable query pattern for transaction retrieval
 */
export async function fetchPurchaseTransactions(
  client: PoolClient,
  listingId: string,
  buyerId: string,
  sellerId: string
): Promise<{
  buyerTransaction: CreditTransaction | null;
  sellerTransaction: CreditTransaction | null;
}> {
  // Use reusable query pattern
  const query = `
    SELECT * FROM credit_transactions 
    WHERE user_id = $1 AND related_listing_id = $2 
    ORDER BY created_at DESC LIMIT 1
  `;

  const [buyerTx, sellerTx] = await Promise.all([
    client.query<CreditTransaction>(query, [buyerId, listingId]),
    client.query<CreditTransaction>(query, [sellerId, listingId]),
  ]);

  return {
    buyerTransaction: buyerTx.rows[0] || null,
    sellerTransaction: sellerTx.rows[0] || null,
  };
}

/**
 * Fetch transaction by ID
 * Reusable query pattern for single transaction retrieval
 */
export async function fetchTransactionById(
  client: PoolClient,
  transactionId: string
): Promise<CreditTransaction | null> {
  const result = await client.query<CreditTransaction>(
    `SELECT * FROM credit_transactions WHERE id = $1`,
    [transactionId]
  );
  return result.rows[0] || null;
}

/**
 * Fetch transactions by listing ID
 * Reusable query pattern for listing-related transactions
 */
export async function fetchTransactionsByListing(
  client: PoolClient,
  listingId: string
): Promise<CreditTransaction[]> {
  const result = await client.query<CreditTransaction>(
    `SELECT * FROM credit_transactions 
     WHERE related_listing_id = $1 
     ORDER BY created_at DESC`,
    [listingId]
  );
  return result.rows;
}

// ============================================
// Validation Helpers
// ============================================

export interface ValidationRule {
  check: () => boolean | Promise<boolean>;
  error: string;
}

/**
 * Run validation rules and collect errors
 */
export async function validateRules(
  rules: ValidationRule[]
): Promise<{ isValid: boolean; errors: string[] }> {
  const errors: string[] = [];

  for (const rule of rules) {
    const isValid = await rule.check();
    if (!isValid) {
      errors.push(rule.error);
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

// ============================================
// Error Helpers
// ============================================

/**
 * Handle database constraint violations
 */
export function handleConstraintViolation(
  error: any,
  constraintMap: Record<string, string>
): never {
  if (error?.code === '23505') {
    // Unique constraint violation
    const constraint = error?.constraint;
    const message = constraintMap[constraint] || 'Duplicate entry';
    throw new BadRequestError(message);
  }
  throw error;
}

