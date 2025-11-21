/**
 * Drop Transfer Service
 * Handles NFT-style ownership transfers
 * Mirrors blockchain transfer functionality without blockchain
 */

import { PoolClient } from 'pg';
import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { BadRequestError, InternalServerError, NotFoundError, UnauthorizedError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { DropOwnershipService } from './dropOwnershipService';
import { DropActivityService } from './dropActivityService';
import { DropUserLookupService } from './dropUserLookupService';

export type TransferType = 'purchase' | 'transfer' | 'gift' | 'sale';

export interface TransferRecord {
  id: string;
  ownershipId: string;
  fromOwnerId: string;
  toOwnerId: string;
  transferType: TransferType;
  transferPrice: number | null;
  transferredAt: Date;
  note: string | null;
  transactionId: string | null;
}

/**
 * Service for transferring drop ownership tokens
 */
export class DropTransferService {
  /**
   * Transfer ownership token to another user
   */
  static async transferToken(
    tokenId: string,
    fromUserId: string,
    toUserId: string,
    options?: {
      transferType?: TransferType;
      transferPrice?: number;
      note?: string;
    }
  ): Promise<TransferRecord> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database pool not available');
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SET LOCAL TRANSACTION ISOLATION LEVEL SERIALIZABLE");

      // Validate recipient exists BEFORE starting transfer
      const recipientExists = await DropUserLookupService.validateRecipient(toUserId);
      if (!recipientExists) {
        throw new BadRequestError('Recipient user does not exist or is invalid');
      }

      if (fromUserId === toUserId) {
        throw new BadRequestError('Cannot transfer token to yourself');
      }

      // Verify current ownership WITHIN transaction using FOR UPDATE lock
      // This prevents race conditions where ownership changes between check and update
      const ownershipResult = await client.query<{
        id: string;
        owner_id: string;
        listing_id: string;
      }>(
        `
          SELECT id, owner_id, listing_id
          FROM drop_ownership
          WHERE id = $1
          FOR UPDATE
        `,
        [tokenId]
      );

      if (ownershipResult.rows.length === 0) {
        throw new NotFoundError('Ownership token not found');
      }

      const ownership = ownershipResult.rows[0];

      if (ownership.owner_id !== fromUserId) {
        throw new UnauthorizedError('You do not own this token');
      }

      // Check if token is listed for sale (cannot transfer listed tokens)
      const listingCheck = await client.query<{ id: string }>(
        `
          SELECT id
          FROM drop_ownership_listings
          WHERE ownership_id = $1 AND status = 'active'
          FOR UPDATE
        `,
        [tokenId]
      );

      if (listingCheck.rows.length > 0) {
        throw new BadRequestError('Cannot transfer a token that is currently listed for sale. Please cancel the listing first.');
      }

      // Update ownership atomically
      await client.query(
        `
          UPDATE drop_ownership
          SET owner_id = $1, updated_at = NOW()
          WHERE id = $2 AND owner_id = $3
        `,
        [toUserId, tokenId, fromUserId]
      );

      // Verify update succeeded
      const verifyResult = await client.query<{ owner_id: string }>(
        `SELECT owner_id FROM drop_ownership WHERE id = $1`,
        [tokenId]
      );

      if (verifyResult.rows.length === 0 || verifyResult.rows[0].owner_id !== toUserId) {
        throw new InternalServerError('Transfer failed: ownership update verification failed');
      }

      // Record transfer
      const transferType = options?.transferType || 'transfer';
      
      // Validate transfer type
      if (transferType === 'sale') {
        // Sale transfers should use the secondary marketplace instead
        throw new BadRequestError('Sale transfers must be done through the secondary marketplace. Use the "List for Sale" feature instead.');
      }

      const transferResult = await client.query<TransferRecord>(
        `
          INSERT INTO drop_ownership_transfers (
            ownership_id, from_owner_id, to_owner_id, transfer_type, transfer_price, note
          ) VALUES ($1, $2, $3, $4, $5, $6)
          RETURNING *
        `,
        [
          tokenId,
          fromUserId,
          toUserId,
          transferType,
          null, // Transfer price is null for direct transfers (sales use marketplace)
          options?.note || null,
        ]
      );

      const transfer = transferResult.rows[0];

      // Log activity
      await DropActivityService.logActivity(client, {
        ownershipId: tokenId,
        activityType: 'transfer',
        actorId: fromUserId,
        relatedUserId: toUserId,
        price: null, // Direct transfers don't have prices
        metadata: {
          transferType,
          note: options?.note,
        },
      });

      await client.query('COMMIT');
      logger.info(`Transferred token ${tokenId} from ${fromUserId} to ${toUserId}`);

      return transfer;
    } catch (error: any) {
      await client.query('ROLLBACK');
      logger.error('Failed to transfer token', {
        error: error?.message,
        tokenId,
        fromUserId,
        toUserId,
      });
      throw error instanceof BadRequestError || error instanceof NotFoundError || error instanceof UnauthorizedError
        ? error
        : new InternalServerError('Failed to transfer token');
    } finally {
      client.release();
    }
  }

  /**
   * Get transfer history for a token (provenance)
   */
  static async getTransferHistory(tokenId: string): Promise<TransferRecord[]> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database pool not available');
    }

    try {
      const result = await pool.query<TransferRecord>(
        `
          SELECT *
          FROM drop_ownership_transfers
          WHERE ownership_id = $1
          ORDER BY transferred_at ASC
        `,
        [tokenId]
      );

      return result.rows;
    } catch (error: any) {
      logger.error('Failed to get transfer history', {
        error: error?.message,
        tokenId,
      });
      throw new InternalServerError('Failed to retrieve transfer history');
    }
  }

  /**
   * Get user's transfer history (sent and received)
   */
  static async getUserTransferHistory(
    userId: string,
    options?: {
      limit?: number;
      offset?: number;
      direction?: 'sent' | 'received' | 'all';
    }
  ): Promise<{
    transfers: TransferRecord[];
    total: number;
  }> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database pool not available');
    }

    const limit = options?.limit || 50;
    const offset = options?.offset || 0;
    const direction = options?.direction || 'all';

    try {
      let whereClause = '';
      if (direction === 'sent') {
        whereClause = 'WHERE from_owner_id = $1';
      } else if (direction === 'received') {
        whereClause = 'WHERE to_owner_id = $1';
      } else {
        whereClause = 'WHERE from_owner_id = $1 OR to_owner_id = $1';
      }

      // Get total count
      const countResult = await pool.query<{ count: string }>(
        `
          SELECT COUNT(*) as count
          FROM drop_ownership_transfers
          ${whereClause}
        `,
        [userId]
      );

      const total = parseInt(countResult.rows[0]?.count || '0', 10);

      // Get transfers
      const result = await pool.query<TransferRecord>(
        `
          SELECT *
          FROM drop_ownership_transfers
          ${whereClause}
          ORDER BY transferred_at DESC
          LIMIT $2 OFFSET $3
        `,
        [userId, limit, offset]
      );

      return { transfers: result.rows, total };
    } catch (error: any) {
      logger.error('Failed to get user transfer history', {
        error: error?.message,
        userId,
      });
      throw new InternalServerError('Failed to retrieve transfer history');
    }
  }
}

