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
        INSERT INTO drop_generated_avatars (
          listing_id, token_number, traits, rarity, rarity_score, avatar_image_url
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (listing_id, token_number) DO UPDATE SET
          traits = EXCLUDED.traits,
          rarity = EXCLUDED.rarity,
          avatar_image_url = EXCLUDED.avatar_image_url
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
        INSERT INTO drop_generated_avatars (
          listing_id, token_number, traits, rarity, rarity_score, avatar_image_url
        )
        VALUES ${values}
        ON CONFLICT (listing_id, token_number) DO UPDATE SET
          traits = EXCLUDED.traits,
          rarity = EXCLUDED.rarity,
          avatar_image_url = EXCLUDED.avatar_image_url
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
          UPDATE drop_generated_avatars
          SET rarity_score = $1
          WHERE listing_id = $2 AND token_number = $3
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
        FROM drop_generated_avatars
        WHERE listing_id = $1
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
        SELECT token_number, traits, rarity, rarity_score, avatar_image_url
        FROM drop_generated_avatars
        WHERE listing_id = $1
        ORDER BY token_number ASC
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
        [`trait-gen-${listingId}`]
      );

      return result.rows[0]?.lock_acquired === true;
    } catch (error) {
      logError('Failed to acquire job lock', error, { listingId });
      return false;
    }
  }
}

