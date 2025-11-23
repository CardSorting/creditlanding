/**
 * Base Avatar Service
 * Centralized service for managing base avatar retrieval and caching
 * Single source of truth for base avatar operations
 * 
 * Principles:
 * - Single Source of Truth: All base avatar logic here
 * - Caching: Efficient caching to reduce database queries
 * - DRY: No duplication of base avatar fetching logic
 * - Clear Interface: Simple, clear API
 */

import { getDatabasePool } from '../../utils/database';
import { logDebug, logError, type ErrorContext } from '../avatarGenerationHelpers';
import { ERROR_MESSAGES, CACHE_KEYS, DB_TABLES, DB_COLUMNS, OPERATION_NAMES } from './constants';
import type { BaseAvatarResult } from './types';

/**
 * Base Avatar Service
 * Manages base avatar retrieval and caching
 */
export class BaseAvatarService {
  // Cache for base avatars (keyed by listingId)
  private static baseAvatarCache: Map<string, string> = new Map();

  /**
   * Get base avatar for a listing
   * Returns cached avatar if available, otherwise fetches from database
   */
  static async getBaseAvatar(listingId: string): Promise<BaseAvatarResult> {
    // Check cache first
    if (this.baseAvatarCache.has(listingId)) {
      logDebug('Using cached base avatar', { listingId });
      return {
        imageUrl: this.baseAvatarCache.get(listingId)!,
        designSetId: '', // Not needed when cached
        cached: true,
      };
    }

    // Fetch from database
    const pool = getDatabasePool();
    
    try {
      // Get design set ID
      const listingResult = await pool.query<{
        design_set_id: string;
      }>(
        `
          SELECT ${DB_COLUMNS.DESIGN_SET_ID}
          FROM ${DB_TABLES.MARKETPLACE_LISTINGS}
          WHERE id = $1
        `,
        [listingId]
      );

      if (listingResult.rows.length === 0) {
        throw new Error(ERROR_MESSAGES.LISTING_NOT_FOUND(listingId));
      }

      const designSetId = listingResult.rows[0].design_set_id;

      // Get the first design image from the design set
      const designResult = await pool.query<{
        image_data_url: string;
      }>(
        `
          SELECT ${DB_COLUMNS.IMAGE_DATA_URL}
          FROM ${DB_TABLES.USER_DESIGNS}
          WHERE ${DB_COLUMNS.DESIGN_SET_ID} = $1
          AND ${DB_COLUMNS.DELETED_AT} IS NULL
          ORDER BY ${DB_COLUMNS.CREATED_AT} ASC
          LIMIT 1
        `,
        [designSetId]
      );

      if (designResult.rows.length === 0) {
        throw new Error(ERROR_MESSAGES.NO_DESIGNS_FOUND(designSetId));
      }

      const baseAvatarUrl = designResult.rows[0].image_data_url;

      // Cache the result
      this.baseAvatarCache.set(listingId, baseAvatarUrl);
      logDebug('Cached base avatar', { listingId, designSetId });

      return {
        imageUrl: baseAvatarUrl,
        designSetId,
        cached: false,
      };
    } catch (error) {
      const errorContext: ErrorContext = {
        listingId,
        operation: OPERATION_NAMES.BASE_AVATAR_FETCH,
      };
      logError('Failed to fetch base avatar', error, errorContext);
      throw error;
    }
  }

  /**
   * Clear base avatar cache for a listing
   * Useful for testing or when base avatar changes
   */
  static clearCache(listingId?: string): void {
    if (listingId) {
      this.baseAvatarCache.delete(listingId);
      logDebug('Cleared base avatar cache', { listingId });
    } else {
      this.baseAvatarCache.clear();
      logDebug('Cleared all base avatar caches');
    }
  }

  /**
   * Check if base avatar is cached
   */
  static isCached(listingId: string): boolean {
    return this.baseAvatarCache.has(listingId);
  }

  /**
   * Get cache size (for monitoring)
   */
  static getCacheSize(): number {
    return this.baseAvatarCache.size;
  }
}

