import { PoolClient } from 'pg';
import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { BadRequestError, InternalServerError, NotFoundError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { PAGINATION } from '../constants';
import type { Tag } from '../types';

// Re-export types for backward compatibility
export type { Tag } from '../types';

export interface TagWithListings extends Tag {
  listingsCount?: number;
}

/**
 * Service for marketplace tag management
 * Handles tag CRUD operations and tag-listing associations
 */
export class TagService {
  /**
   * Normalize tag name (lowercase, replace spaces with hyphens, remove special chars)
   */
  static normalizeTagName(name: string): string {
    return name
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-_]/g, '')
      .substring(0, 50);
  }

  /**
   * Validate tag name
   */
  static validateTagName(name: string): void {
    const normalized = this.normalizeTagName(name);
    if (normalized.length < 2) {
      throw new BadRequestError('Tag name must be at least 2 characters');
    }
    if (normalized.length > 50) {
      throw new BadRequestError('Tag name cannot exceed 50 characters');
    }
  }

  /**
   * Create or get existing tag
   * Returns existing tag if found, creates new one otherwise
   */
  static async createOrGetTag(
    name: string,
    displayName?: string,
    category?: string,
    clientOrPool?: PoolClient
  ): Promise<Tag> {
    const pool = neonDatabase.getPool();
    const executor: PoolClient | null = clientOrPool || (pool ? await pool.connect() : null);
    if (!executor) {
      throw new InternalServerError('Database connection not available');
    }

    const shouldRelease = !clientOrPool;

    try {
      this.validateTagName(name);
      const normalizedName = this.normalizeTagName(name);
      const finalDisplayName = displayName || name;

      // Try to get existing tag
      const existing = await executor.query<Tag>(
        `SELECT * FROM tags WHERE name = $1`,
        [normalizedName]
      );

      if (existing.rows.length > 0) {
        return existing.rows[0];
      }

      // Create new tag
      const result = await executor.query<Tag>(
        `INSERT INTO tags (name, display_name, category)
         VALUES ($1, $2, $3)
         ON CONFLICT (name) DO UPDATE SET display_name = EXCLUDED.display_name
         RETURNING *`,
        [normalizedName, finalDisplayName, category || null]
      );

      return result.rows[0];
    } catch (error: any) {
      if (error instanceof BadRequestError) {
        throw error;
      }

      logger.error('Failed to create or get tag', {
        error: error?.message,
        name,
      });
      throw new InternalServerError('Failed to create tag');
    } finally {
      if (shouldRelease && executor) {
        executor.release();
      }
    }
  }

  /**
   * Get tag by name or ID
   */
  static async getTag(
    identifier: string,
    clientOrPool?: PoolClient
  ): Promise<Tag | null> {
    const pool = neonDatabase.getPool();
    const executor: PoolClient | null = clientOrPool || (pool ? await pool.connect() : null);
    if (!executor) {
      throw new InternalServerError('Database connection not available');
    }

    const shouldRelease = !clientOrPool;

    try {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier);
      
      const query = isUuid
        ? `SELECT * FROM tags WHERE id = $1`
        : `SELECT * FROM tags WHERE name = $1`;
      
      const result = await executor.query<Tag>(query, [identifier]);
      return result.rows[0] || null;
    } catch (error: any) {
      logger.error('Failed to get tag', {
        error: error?.message,
        identifier,
      });
      throw new InternalServerError('Failed to retrieve tag');
    } finally {
      if (shouldRelease && executor) {
        executor.release();
      }
    }
  }

  /**
   * Get all tags with optional filtering
   */
  static async getTags(
    options: {
      category?: string;
      search?: string;
      limit?: number;
      sortBy?: 'name' | 'usage_count' | 'created_at';
      sortOrder?: 'asc' | 'desc';
    } = {},
    clientOrPool?: PoolClient
  ): Promise<Tag[]> {
    const pool = neonDatabase.getPool();
    const executor: PoolClient | null = clientOrPool || (pool ? await pool.connect() : null);
    if (!executor) {
      throw new InternalServerError('Database connection not available');
    }

    const shouldRelease = !clientOrPool;

    try {
      const conditions: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (options.category) {
        conditions.push(`category = $${paramIndex++}`);
        values.push(options.category);
      }

      if (options.search) {
        conditions.push(`(LOWER(name) LIKE $${paramIndex} OR LOWER(display_name) LIKE $${paramIndex})`);
        values.push(`%${options.search.toLowerCase()}%`);
        paramIndex++;
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      
      const validSortFields = ['name', 'usage_count', 'created_at'];
      const sortBy = validSortFields.includes(options.sortBy || '') ? options.sortBy : 'usage_count';
      const sortOrder = options.sortOrder === 'asc' ? 'ASC' : 'DESC';
      const limit = options.limit && options.limit > 0 ? Math.min(options.limit, PAGINATION.MAX_LIMIT) : PAGINATION.TAG_LIMIT;

      const query = `
        SELECT * FROM tags
        ${whereClause}
        ORDER BY ${sortBy} ${sortOrder}
        LIMIT $${paramIndex}
      `;
      values.push(limit);

      const result = await executor.query<Tag>(query, values);
      return result.rows;
    } catch (error: any) {
      logger.error('Failed to get tags', {
        error: error?.message,
        options,
      });
      throw new InternalServerError('Failed to retrieve tags');
    } finally {
      if (shouldRelease && executor) {
        executor.release();
      }
    }
  }

  /**
   * Get popular tags (most used)
   */
  static async getPopularTags(
    limit: number = PAGINATION.TAG_LIMIT,
    clientOrPool?: PoolClient
  ): Promise<Tag[]> {
    return this.getTags(
      {
        sortBy: 'usage_count',
        sortOrder: 'desc',
        limit,
      },
      clientOrPool
    );
  }

  /**
   * Update tag display name or category
   */
  static async updateTag(
    tagId: string,
    updates: {
      displayName?: string;
      category?: string | null;
    },
    clientOrPool?: PoolClient
  ): Promise<Tag> {
    const pool = neonDatabase.getPool();
    const executor: PoolClient | null = clientOrPool || (pool ? await pool.connect() : null);
    if (!executor) {
      throw new InternalServerError('Database connection not available');
    }

    const shouldRelease = !clientOrPool;

    try {
      const updateFields: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (updates.displayName !== undefined) {
        updateFields.push(`display_name = $${paramIndex++}`);
        values.push(updates.displayName);
      }

      if (updates.category !== undefined) {
        updateFields.push(`category = $${paramIndex++}`);
        values.push(updates.category);
      }

      if (updateFields.length === 0) {
        const existing = await this.getTag(tagId, executor);
        if (!existing) {
          throw new NotFoundError('Tag not found');
        }
        return existing;
      }

      values.push(tagId);
      const query = `
        UPDATE tags
        SET ${updateFields.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING *
      `;

      const result = await executor.query<Tag>(query, values);

      if (result.rows.length === 0) {
        throw new NotFoundError('Tag not found');
      }

      return result.rows[0];
    } catch (error: any) {
      if (error instanceof NotFoundError) {
        throw error;
      }

      logger.error('Failed to update tag', {
        error: error?.message,
        tagId,
        updates,
      });
      throw new InternalServerError('Failed to update tag');
    } finally {
      if (shouldRelease && executor) {
        executor.release();
      }
    }
  }

  /**
   * Associate tags with a listing
   */
  static async associateTagsWithListing(
    listingId: string,
    tagNames: string[],
    client: PoolClient
  ): Promise<void> {
    if (!tagNames || tagNames.length === 0) {
      return;
    }

    // Validate and normalize tag names
    const normalizedTags = tagNames
      .map(name => this.normalizeTagName(name))
      .filter(name => name.length >= 2);

    if (normalizedTags.length === 0) {
      return;
    }

    // Create or get tags
    const tags: Tag[] = [];
    for (const tagName of normalizedTags) {
      const tag = await this.createOrGetTag(tagName, tagName, undefined, client);
      tags.push(tag);
    }

    // Remove existing associations
    await client.query(
      `DELETE FROM listing_tags WHERE listing_id = $1`,
      [listingId]
    );

    // Create new associations
    if (tags.length > 0) {
      const values = tags.map((_, index) => `($1, $${index + 2}, CURRENT_TIMESTAMP)`).join(', ');
      const tagIds = tags.map(t => t.id);
      
      await client.query(
        `INSERT INTO listing_tags (listing_id, tag_id, created_at)
         VALUES ${values}
         ON CONFLICT (listing_id, tag_id) DO NOTHING`,
        [listingId, ...tagIds]
      );

      // Update usage counts
      await client.query(
        `UPDATE tags
         SET usage_count = (
           SELECT COUNT(*) FROM listing_tags lt
           JOIN marketplace_listings ml ON ml.id = lt.listing_id
           WHERE lt.tag_id = tags.id
             AND ml.status = 'active'
             AND ml.deleted_at IS NULL
         )
         WHERE id = ANY($1::uuid[])`,
        [tagIds]
      );
    }
  }

  /**
   * Get tags for a listing
   */
  static async getListingTags(
    listingId: string,
    clientOrPool?: PoolClient
  ): Promise<Tag[]> {
    const pool = neonDatabase.getPool();
    const executor: PoolClient | null = clientOrPool || (pool ? await pool.connect() : null);
    if (!executor) {
      throw new InternalServerError('Database connection not available');
    }

    const shouldRelease = !clientOrPool;

    try {
      const result = await executor.query<Tag>(
        `SELECT t.* FROM tags t
         INNER JOIN listing_tags lt ON lt.tag_id = t.id
         WHERE lt.listing_id = $1
         ORDER BY t.display_name ASC`,
        [listingId]
      );

      return result.rows;
    } catch (error: any) {
      logger.error('Failed to get listing tags', {
        error: error?.message,
        listingId,
      });
      throw new InternalServerError('Failed to retrieve listing tags');
    } finally {
      if (shouldRelease && executor) {
        executor.release();
      }
    }
  }

  /**
   * Get tags by IDs or names
   */
  static async getTagsByIdentifiers(
    identifiers: string[],
    clientOrPool?: PoolClient
  ): Promise<Tag[]> {
    if (!identifiers || identifiers.length === 0) {
      return [];
    }

    const pool = neonDatabase.getPool();
    const executor: PoolClient | null = clientOrPool || (pool ? await pool.connect() : null);
    if (!executor) {
      throw new InternalServerError('Database connection not available');
    }

    const shouldRelease = !clientOrPool;

    try {
      // Check if identifiers are UUIDs or names
      const uuids = identifiers.filter(id => 
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
      );
      const names = identifiers.filter(id => !uuids.includes(id));

      const conditions: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (uuids.length > 0) {
        conditions.push(`id = ANY($${paramIndex}::uuid[])`);
        values.push(uuids);
        paramIndex++;
      }

      if (names.length > 0) {
        const normalizedNames = names.map(name => this.normalizeTagName(name));
        conditions.push(`name = ANY($${paramIndex}::varchar[])`);
        values.push(normalizedNames);
        paramIndex++;
      }

      if (conditions.length === 0) {
        return [];
      }

      const query = `SELECT * FROM tags WHERE ${conditions.join(' OR ')}`;
      const result = await executor.query<Tag>(query, values);

      return result.rows;
    } catch (error: any) {
      logger.error('Failed to get tags by identifiers', {
        error: error?.message,
        identifiers,
      });
      throw new InternalServerError('Failed to retrieve tags');
    } finally {
      if (shouldRelease && executor) {
        executor.release();
      }
    }
  }
}

