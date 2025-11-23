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
}

