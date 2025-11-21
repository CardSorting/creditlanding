/**
 * Drop Transfer Service
 * Handles transfer history and provenance tracking for NFT-style drops
 * Transfers are recorded when drops are purchased through the marketplace.
 * The drop system focuses on ownership tracking and provenance, not secondary sales.
 */

import { InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { TransferRecord, TransferType, TransferHistoryOptions, PaginationOptions } from '../types';
import { getDatabasePool } from '../utils/database';
import { QueryBuilder } from '../utils/queryBuilder';
import { withServiceErrorHandling, parseCount } from '../utils/serviceHelpers';
import { PAGINATION, QUERY_FRAGMENTS } from '../constants';

// Re-export types for backward compatibility
export type { TransferType, TransferRecord };

/**
 * Service for tracking transfer history (provenance)
 * Transfers are recorded when drops are purchased through the marketplace.
 * The drop system focuses on ownership tracking and provenance.
 */
export class DropTransferService {
  /**
   * Get transfer history for a token (provenance)
   */
  static async getTransferHistory(tokenId: string): Promise<TransferRecord[]> {
    return withServiceErrorHandling(async () => {
      const pool = getDatabasePool();

      const result = await pool.query<TransferRecord>(
        `
          SELECT *
          FROM drop_ownership_transfers
          WHERE ownership_id = $1
          ${QUERY_FRAGMENTS.ORDER_BY.TRANSFERRED_ASC}
        `,
        [tokenId]
      );

      return result.rows;
    }, { operation: 'get transfer history', tokenId });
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
    return withServiceErrorHandling(async () => {
      const pool = getDatabasePool();
      const limit = options?.limit || PAGINATION.TRANSFER_LIMIT;
      const offset = options?.offset || 0;
      const direction = options?.direction || 'all';

      // Build WHERE clause using QueryBuilder
      const builder = QueryBuilder.create();
      if (direction === 'sent') {
        builder.equals('from_owner_id', userId);
      } else if (direction === 'received') {
        builder.equals('to_owner_id', userId);
      } else {
        builder.addRaw('(from_owner_id = ? OR to_owner_id = ?)', userId, userId);
      }

      const whereClause = builder.buildWhere();
      const params = builder.getParams();

      // Get total count
      const countResult = await pool.query<{ count: string }>(
        `
          SELECT COUNT(*) as count
          FROM drop_ownership_transfers
          ${whereClause}
        `,
        params
      );

      const total = parseCount(countResult.rows);

      // Get transfers
      const result = await pool.query<TransferRecord>(
        `
          SELECT *
          FROM drop_ownership_transfers
          ${whereClause}
          ${QUERY_FRAGMENTS.ORDER_BY.TRANSFERRED_DESC}
          LIMIT $${params.length + 1} OFFSET $${params.length + 2}
        `,
        [...params, limit, offset]
      );

      return { transfers: result.rows, total };
    }, { operation: 'get user transfer history', userId });
  }
}

