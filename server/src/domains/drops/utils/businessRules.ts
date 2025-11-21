/**
 * Business Rules
 * Single source of truth for business logic and validation
 */

import { PoolClient } from 'pg';
import { BadRequestError, NotFoundError, UnauthorizedError } from '../../../shared/errors';
import { DropOwnershipService } from '../services/dropOwnershipService';
import { ERROR_MESSAGES, LISTING_STATUS } from '../constants';

/**
 * Verify ownership of a token
 * Throws appropriate errors if ownership check fails
 */
export async function verifyTokenOwnership(
  tokenId: string,
  userId: string
): Promise<void> {
  const ownership = await DropOwnershipService.getOwnershipToken(tokenId);
  if (!ownership) {
    throw new NotFoundError(ERROR_MESSAGES.OWNERSHIP_TOKEN_NOT_FOUND);
  }
  if (ownership.ownerId !== userId) {
    throw new UnauthorizedError(ERROR_MESSAGES.NOT_TOKEN_OWNER);
  }
}

/**
 * Verify listing ownership
 * Throws appropriate errors if ownership check fails
 */
export async function verifyListingOwnership(
  client: PoolClient,
  listingId: string,
  userId: string
): Promise<{ ownershipId: string; sellerId: string; status: string }> {
  const result = await client.query<{ ownership_id: string; seller_id: string; status: string }>(
    `
      SELECT ownership_id, seller_id, status
      FROM drop_ownership_listings
      WHERE id = $1
      FOR UPDATE
    `,
    [listingId]
  );

  if (result.rows.length === 0) {
    throw new NotFoundError(ERROR_MESSAGES.LISTING_NOT_FOUND);
  }

  const listing = result.rows[0];
  if (listing.seller_id !== userId) {
    throw new UnauthorizedError(ERROR_MESSAGES.NOT_TOKEN_OWNER);
  }

  return listing;
}

/**
 * Verify listing is active
 */
export function verifyListingIsActive(status: string): void {
  if (status !== LISTING_STATUS.ACTIVE) {
    throw new BadRequestError(ERROR_MESSAGES.ONLY_ACTIVE_CAN_CANCEL);
  }
}

/**
 * Verify user is not purchasing their own listing
 */
export function verifyNotSelfPurchase(sellerId: string, buyerId: string): void {
  if (sellerId === buyerId) {
    throw new BadRequestError(ERROR_MESSAGES.CANNOT_PURCHASE_OWN_LISTING);
  }
}

/**
 * Check if listing exists and is active
 */
export async function getActiveListing(
  client: PoolClient,
  listingId: string
): Promise<{
  id: string;
  ownership_id: string;
  seller_id: string;
  price_credits: number;
  status: string;
  created_at: Date;
  updated_at: Date;
  ended_at: Date | null;
  buyer_id: string | null;
  purchase_transaction_id: string | null;
}> {
  const result = await client.query<{
    id: string;
    ownership_id: string;
    seller_id: string;
    price_credits: number;
    status: string;
    created_at: Date;
    updated_at: Date;
    ended_at: Date | null;
    buyer_id: string | null;
    purchase_transaction_id: string | null;
  }>(
    `
      SELECT *
      FROM drop_ownership_listings
      WHERE id = $1 AND status = $2
      FOR UPDATE
    `,
    [listingId, LISTING_STATUS.ACTIVE]
  );

  if (result.rows.length === 0) {
    throw new NotFoundError(ERROR_MESSAGES.LISTING_NOT_AVAILABLE);
  }

  return result.rows[0];
}

/**
 * Check if token has active listing
 */
export async function checkActiveListing(
  client: PoolClient,
  tokenId: string
): Promise<boolean> {
  const result = await client.query<{ id: string }>(
    `
      SELECT id
      FROM drop_ownership_listings
      WHERE ownership_id = $1 AND status = $2
      FOR UPDATE
    `,
    [tokenId, LISTING_STATUS.ACTIVE]
  );

  return result.rows.length > 0;
}

