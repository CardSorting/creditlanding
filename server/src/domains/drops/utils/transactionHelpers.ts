/**
 * Transaction Helpers
 * Common transaction operation patterns
 */

import { PoolClient } from 'pg';
import { BadRequestError, NotFoundError, UnauthorizedError } from '../../../shared/errors';
import { DropOwnershipService } from '../services/dropOwnershipService';
import { DropActivityService } from '../services/dropActivityService';
import { ERROR_MESSAGES } from '../constants';

/**
 * Verify ownership within a transaction
 */
export async function verifyOwnership(
  client: PoolClient,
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
 * Transfer ownership within a transaction
 */
export async function transferOwnership(
  client: PoolClient,
  tokenId: string,
  fromUserId: string,
  toUserId: string,
  transferType: 'purchase' | 'transfer' | 'gift' | 'sale',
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
    activityType: transferType === 'sale' ? 'sale' : 'transfer',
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
 */
export async function processCreditTransfer(
  client: PoolClient,
  buyerId: string,
  sellerId: string,
  amount: number,
  description: string
): Promise<void> {
  const { WalletService } = await import('../../marketplace/services/walletService');
  const { CreditService } = await import('../../marketplace/services/creditService');

  // Check buyer wallet
  const buyerWallet = await WalletService.ensureWallet(buyerId, client);
  if (buyerWallet.balance < amount) {
    throw new BadRequestError('Insufficient credits');
  }

  // Debit buyer
  await CreditService.adjustBalanceWithTransaction(
    client,
    buyerId,
    -amount,
    {
      type: 'purchase_debit',
      description: `${description} (debit)`,
      counterpartyId: sellerId,
    }
  );

  // Credit seller
  await CreditService.adjustBalanceWithTransaction(
    client,
    sellerId,
    amount,
    {
      type: 'sale_credit',
      description: `${description} (credit)`,
      counterpartyId: buyerId,
    }
  );
}

/**
 * Update listing status within a transaction
 */
export async function updateListingStatus(
  client: PoolClient,
  listingId: string,
  status: 'active' | 'sold' | 'cancelled',
  buyerId?: string | null
): Promise<void> {
  if (status === 'sold' && buyerId) {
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

