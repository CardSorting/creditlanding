/**
 * Database Operations
 * Centralized database operations for avatar generation
 * Single source of truth for all database interactions
 * 
 * Principles:
 * - Single Source of Truth: All DB operations in one place
 * - DRY: No duplication of query patterns
 * - Prepared Statements: Efficient query execution
 */

import { PoolClient } from 'pg';
import { getDatabasePool } from '../../utils/database';
import type { GeneratedAvatar } from '../dropTraitGenerationService';
import { logError, logDebug, type ErrorContext } from '../avatarGenerationHelpers';
import { DB_TABLES, DB_COLUMNS, JOB_LOCK_PREFIX } from './constants';

/**
 * Centralized Database Operations
 * All database operations for avatar generation in one place
 */
export class AvatarGenerationDatabaseOperations {
  /**
   * Store a single avatar (single source of truth for avatar storage)
   */
  static async storeAvatar(
    listingId: string,
    avatar: GeneratedAvatar,
    client?: PoolClient
  ): Promise<void> {
    const query = client || getDatabasePool();
    
    await query.query(
      `
        INSERT INTO ${DB_TABLES.DROP_GENERATED_AVATARS} (
          ${DB_COLUMNS.LISTING_ID}, ${DB_COLUMNS.TOKEN_NUMBER}, ${DB_COLUMNS.TRAITS}, ${DB_COLUMNS.RARITY}, ${DB_COLUMNS.RARITY_SCORE}, ${DB_COLUMNS.AVATAR_IMAGE_URL}
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (${DB_COLUMNS.LISTING_ID}, ${DB_COLUMNS.TOKEN_NUMBER}) DO UPDATE SET
          ${DB_COLUMNS.TRAITS} = EXCLUDED.${DB_COLUMNS.TRAITS},
          ${DB_COLUMNS.RARITY} = EXCLUDED.${DB_COLUMNS.RARITY},
          ${DB_COLUMNS.AVATAR_IMAGE_URL} = EXCLUDED.${DB_COLUMNS.AVATAR_IMAGE_URL}
      `,
      [
        listingId,
        avatar.tokenNumber,
        JSON.stringify(avatar.traits),
        avatar.rarity,
        avatar.rarityScore || null,
        avatar.avatarImageUrl,
      ]
    );
  }

  /**
   * Store multiple avatars in batch (optimized)
   */
  static async storeAvatarsBatch(
    listingId: string,
    avatars: GeneratedAvatar[],
    client?: PoolClient
  ): Promise<void> {
    if (avatars.length === 0) {
      return;
    }

    const query = client || getDatabasePool();

    // Use batch insert for better performance
    const values = avatars.map((_, idx) => {
      const paramBase = idx * 6;
      return `($${paramBase + 1}, $${paramBase + 2}, $${paramBase + 3}, $${paramBase + 4}, $${paramBase + 5}, $${paramBase + 6})`;
    }).join(', ');

    const params = avatars.flatMap(avatar => [
      listingId,
      avatar.tokenNumber,
      JSON.stringify(avatar.traits),
      avatar.rarity,
      avatar.rarityScore || null,
      avatar.avatarImageUrl,
    ]);

    await query.query(
      `
        INSERT INTO ${DB_TABLES.DROP_GENERATED_AVATARS} (
          ${DB_COLUMNS.LISTING_ID}, ${DB_COLUMNS.TOKEN_NUMBER}, ${DB_COLUMNS.TRAITS}, ${DB_COLUMNS.RARITY}, ${DB_COLUMNS.RARITY_SCORE}, ${DB_COLUMNS.AVATAR_IMAGE_URL}
        )
        VALUES ${values}
        ON CONFLICT (${DB_COLUMNS.LISTING_ID}, ${DB_COLUMNS.TOKEN_NUMBER}) DO UPDATE SET
          ${DB_COLUMNS.TRAITS} = EXCLUDED.${DB_COLUMNS.TRAITS},
          ${DB_COLUMNS.RARITY} = EXCLUDED.${DB_COLUMNS.RARITY},
          ${DB_COLUMNS.AVATAR_IMAGE_URL} = EXCLUDED.${DB_COLUMNS.AVATAR_IMAGE_URL}
      `,
      params
    );

    logDebug('Stored batch of avatars', {
      listingId,
      batchSize: avatars.length,
      tokenRange: `${avatars[0].tokenNumber}-${avatars[avatars.length - 1].tokenNumber}`,
    });
  }

  /**
   * Update rarity scores in batch
   */
  static async updateRarityScores(
    listingId: string,
    avatars: GeneratedAvatar[],
    client?: PoolClient
  ): Promise<void> {
    const query = client || getDatabasePool();

    for (const avatar of avatars) {
      await query.query(
        `
          UPDATE ${DB_TABLES.DROP_GENERATED_AVATARS}
          SET ${DB_COLUMNS.RARITY_SCORE} = $1
          WHERE ${DB_COLUMNS.LISTING_ID} = $2 AND ${DB_COLUMNS.TOKEN_NUMBER} = $3
        `,
        [avatar.rarityScore || null, listingId, avatar.tokenNumber]
      );
    }
  }

  /**
   * Get count of generated avatars
   */
  static async getGeneratedAvatarCount(
    listingId: string,
    client?: PoolClient
  ): Promise<number> {
    const query = client || getDatabasePool();
    
    const result = await query.query<{ count: string }>(
      `
        SELECT COUNT(*) as count
        FROM ${DB_TABLES.DROP_GENERATED_AVATARS}
        WHERE ${DB_COLUMNS.LISTING_ID} = $1
      `,
      [listingId]
    );

    return parseInt(result.rows[0]?.count || '0', 10);
  }

  /**
   * Get all generated avatars for a listing
   */
  static async getAllGeneratedAvatars(listingId: string): Promise<GeneratedAvatar[]> {
    const pool = getDatabasePool();
    const result = await pool.query<{
      token_number: number;
      traits: any;
      rarity: string;
      rarity_score: number | null;
      avatar_image_url: string;
    }>(
      `
        SELECT ${DB_COLUMNS.TOKEN_NUMBER}, ${DB_COLUMNS.TRAITS}, ${DB_COLUMNS.RARITY}, ${DB_COLUMNS.RARITY_SCORE}, ${DB_COLUMNS.AVATAR_IMAGE_URL}
        FROM ${DB_TABLES.DROP_GENERATED_AVATARS}
        WHERE ${DB_COLUMNS.LISTING_ID} = $1
        ORDER BY ${DB_COLUMNS.TOKEN_NUMBER} ASC
      `,
      [listingId]
    );

    return result.rows.map(row => ({
      tokenNumber: row.token_number,
      traits: Array.isArray(row.traits) ? row.traits : [],
      rarity: row.rarity as any,
      rarityScore: row.rarity_score ? parseFloat(row.rarity_score.toString()) : undefined,
      avatarImageUrl: row.avatar_image_url,
    }));
  }

  /**
   * Acquire job lock using PostgreSQL advisory lock
   */
  static async acquireJobLock(
    listingId: string,
    client?: PoolClient
  ): Promise<boolean> {
    const query = client || getDatabasePool();

    try {
      const result = await query.query<{ lock_acquired: boolean }>(
        `
          SELECT pg_try_advisory_xact_lock(hashtext($1)) as lock_acquired
        `,
        [`${JOB_LOCK_PREFIX}${listingId}`]
      );

      return result.rows[0]?.lock_acquired === true;
    } catch (error) {
      logError('Failed to acquire job lock', error, { listingId });
      return false;
    }
  }

  /**
   * Get existing trait combination keys from database
   * Used to prevent collisions when generating new combinations (especially when resuming)
   * 
   * Generates keys directly from stored traits array format without needing factory reconstruction
   */
  static async getExistingCombinationKeys(
    listingId: string,
    client?: PoolClient
  ): Promise<Set<string>> {
    const query = client || getDatabasePool();
    
    const result = await query.query<{ traits: any }>(
      `
        SELECT ${DB_COLUMNS.TRAITS}
        FROM ${DB_TABLES.DROP_GENERATED_AVATARS}
        WHERE ${DB_COLUMNS.LISTING_ID} = $1
      `,
      [listingId]
    );
    
    const keys = new Set<string>();
    
    for (const row of result.rows) {
      // Traits are stored as array: [{ trait_type: string, value: string }]
      // Generate key directly from this format (matches getCombinationKey logic)
      if (Array.isArray(row.traits) && row.traits.length > 0) {
        // Sort traits by category to ensure consistent key generation
        const sortedTraits = [...row.traits].sort((a, b) => {
          const categoryOrder = ['background', 'eyes', 'expression', 'clothing', 'accessories', 'specialEffects'];
          const aIndex = categoryOrder.indexOf(a.trait_type?.toLowerCase() || '');
          const bIndex = categoryOrder.indexOf(b.trait_type?.toLowerCase() || '');
          return (aIndex === -1 ? 999 : aIndex) - (bIndex === -1 ? 999 : bIndex);
        });
        
        // Generate key: "category:trait_id|category:trait_id"
        // trait_id is constructed as: category_value (normalized)
        const keyParts = sortedTraits
          .filter(trait => trait && trait.trait_type && trait.value)
          .map(trait => {
            const category = trait.trait_type.toLowerCase();
            const traitId = `${category}_${trait.value}`.toLowerCase().replace(/\s+/g, '_');
            return `${category}:${traitId}`;
          });
        
        if (keyParts.length > 0) {
          keys.add(keyParts.join('|'));
        }
      }
    }

    logDebug('Fetched existing combination keys from database', {
      listingId,
      existingCount: keys.size,
      totalRows: result.rows.length,
    });

    return keys;
  }

  /**
   * Check if a trait combination already exists in the database
   */
  static async combinationExists(
    listingId: string,
    combinationKey: string,
    client?: PoolClient
  ): Promise<boolean> {
    const existingKeys = await this.getExistingCombinationKeys(listingId, client);
    return existingKeys.has(combinationKey);
  }
}

