/**
 * Drop Transfer Service
 * Handles transfer history and provenance tracking for NFT-style drops
 * Note: Manual transfers have been removed - transfers now only occur through the secondary marketplace
 */

import { InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { TransferRecord, TransferType, TransferHistoryOptions, PaginationOptions } from '../types';
import { getDatabasePool } from '../utils/database';
import { PAGINATION } from '../constants';

// Re-export types for backward compatibility
export type { TransferType, TransferRecord };

/**
 * Service for tracking transfer history (provenance)
 * Manual transfers have been removed - all transfers now go through the secondary marketplace
 */
export class DropTransferService {
  /**
   * Get transfer history for a token (provenance)
   */
  static async getTransferHistory(tokenId: string): Promise<TransferRecord[]> {
    const pool = getDatabasePool();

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
    options?: TransferHistoryOptions
  ): Promise<{
    transfers: TransferRecord[];
    total: number;
  }> {
    const pool = getDatabasePool();
    const limit = options?.limit || PAGINATION.TRANSFER_LIMIT;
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

