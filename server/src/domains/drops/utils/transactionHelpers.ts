/**
 * Transaction Helpers
 * Common transaction operation patterns
 */

import { PoolClient } from 'pg';
import { BadRequestError } from '../../../shared/errors';
import { DropActivityService } from '../services/dropActivityService';
import { ERROR_MESSAGES, LISTING_STATUS, TRANSFER_TYPE } from '../constants';
import { verifyTokenOwnership } from './businessRules';

/**
 * Verify ownership within a transaction
 * Uses centralized business rule helper
 */
export async function verifyOwnership(
  client: PoolClient,
  tokenId: string,
  userId: string
): Promise<void> {
  // Use centralized business rule (works outside transactions too)
  await verifyTokenOwnership(tokenId, userId);
}

/**
 * Transfer ownership within a transaction
 */
export async function transferOwnership(
  client: PoolClient,
  tokenId: string,
  fromUserId: string,
  toUserId: string,
  transferType: typeof TRANSFER_TYPE[keyof typeof TRANSFER_TYPE],
  transferPrice: number | null = null
): Promise<void> {
  // Update ownership
  await client.query(
    `
      UPDATE drop_ownership
      SET owner_id = $1, updated_at = NOW()
      WHERE id = $2 AND owner_id = $3
    `,
    [toUserId, tokenId, fromUserId]
  );

  // Record transfer
  await client.query(
    `
      INSERT INTO drop_ownership_transfers (
        ownership_id, from_owner_id, to_owner_id, transfer_type, transfer_price
      ) VALUES ($1, $2, $3, $4, $5)
    `,
    [tokenId, fromUserId, toUserId, transferType, transferPrice]
  );

  // Log activity
  await DropActivityService.logActivity(client, {
    ownershipId: tokenId,
    activityType: transferType === TRANSFER_TYPE.SALE ? TRANSFER_TYPE.SALE : TRANSFER_TYPE.TRANSFER,
    actorId: fromUserId,
    relatedUserId: toUserId,
    price: transferPrice,
    metadata: {
      transferType,
    },
  });
}

/**
 * Process credit transfer (debit buyer, credit seller)
 * NOTE: This functionality has been removed as it duplicates marketplace features.
 * Drops focus on ownership tracking and provenance, not secondary sales.
 */
export async function processCreditTransfer(
  client: PoolClient,
  buyerId: string,
  sellerId: string,
  amount: number,
  description: string
): Promise<void> {
  throw new BadRequestError('Credit transfers are not supported in the drop system. Use the marketplace for sales.');
}

/**
 * Update listing status within a transaction
 */
export async function updateListingStatus(
  client: PoolClient,
  listingId: string,
  status: typeof LISTING_STATUS[keyof typeof LISTING_STATUS],
  buyerId?: string | null
): Promise<void> {
  if (status === LISTING_STATUS.SOLD && buyerId) {
    await client.query(
      `
        UPDATE drop_ownership_listings
        SET status = $1, buyer_id = $2, ended_at = NOW(), updated_at = NOW()
        WHERE id = $3
      `,
      [status, buyerId, listingId]
    );
  } else {
    await client.query(
      `
        UPDATE drop_ownership_listings
        SET status = $1, ended_at = NOW(), updated_at = NOW()
        WHERE id = $2
      `,
      [status, listingId]
    );
  }
}

