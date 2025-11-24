import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { BadRequestError, InternalServerError, NotFoundError, ForbiddenError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { ListingService } from '../../marketplace/services/listingService';
import { MarketplaceListingWithDesigns } from '../../marketplace/services/listingTypes';
import { TagService } from '../../marketplace/services/tagService';

const MIN_LISTING_PRICE = 10;
const MAX_LISTING_PRICE = 100_000;

export interface ListingStats {
  totalListings: number;
  activeListings: number;
  pausedListings: number;
  soldOutListings: number;
  totalSales: number;
  totalRevenue: number;
  averagePrice: number;
}

export interface ListingWithStats extends MarketplaceListingWithDesigns {
  revenue: number;
  views?: number;
  conversionRate?: number;
}

export interface CreatorListingsResponse {
  listings: ListingWithStats[];
  stats: ListingStats;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/**
 * Service for creator listing management operations
 * Provides CRUD operations and analytics for creators managing their marketplace listings
 */
export class ListingManagementService {
  /**
   * Update a listing owned by the creator
   */
  static async updateListing(
    listingId: string,
    creatorId: string,
    updates: {
      title?: string;
      description?: string;
      priceCredits?: number;
      status?: 'active' | 'paused' | 'sold_out';
      stockLimit?: number | null;
      tags?: string[];
    }
  ): Promise<MarketplaceListingWithDesigns> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    if (!listingId || !creatorId) {
      throw new BadRequestError('Listing ID and Creator ID are required');
    }

    // Validate price if provided
    if (updates.priceCredits !== undefined) {
      if (updates.priceCredits < MIN_LISTING_PRICE) {
        throw new BadRequestError(`Price must be at least ${MIN_LISTING_PRICE} credits`);
      }
      if (updates.priceCredits > MAX_LISTING_PRICE) {
        throw new BadRequestError(`Price cannot exceed ${MAX_LISTING_PRICE} credits`);
      }
    }

    // Validate stock limit if provided
    if (updates.stockLimit !== undefined && updates.stockLimit !== null) {
      if (updates.stockLimit < 1) {
        throw new BadRequestError('Stock limit must be at least 1');
      }
    }

    // Validate title if provided
    if (updates.title !== undefined) {
      if (updates.title.length < 3) {
        throw new BadRequestError('Title must be at least 3 characters');
      }
      if (updates.title.length > 255) {
        throw new BadRequestError('Title cannot exceed 255 characters');
      }
    }

    // Validate description if provided
    if (updates.description !== undefined && updates.description.length > 5000) {
      throw new BadRequestError('Description cannot exceed 5000 characters');
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SET LOCAL TRANSACTION ISOLATION LEVEL SERIALIZABLE");

      // Verify ownership and get current listing
      const listingCheck = await client.query<{
        id: string;
        seller_id: string;
        status: string;
        stock_available: number | null;
        stock_limit: number | null;
      }>(
        `SELECT id, seller_id, status, stock_available, stock_limit
         FROM marketplace_listings 
         WHERE id = $1 AND deleted_at IS NULL
         FOR UPDATE`,
        [listingId]
      );

      if (listingCheck.rows.length === 0) {
        throw new NotFoundError('Listing not found');
      }

      const listing = listingCheck.rows[0];

      // Verify ownership
      if (listing.seller_id !== creatorId) {
        throw new ForbiddenError('You do not have permission to update this listing');
      }

      // Build update query dynamically
      const updateFields: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (updates.title !== undefined) {
        updateFields.push(`title = $${paramIndex++}`);
        values.push(updates.title);
      }

      if (updates.description !== undefined) {
        updateFields.push(`description = $${paramIndex++}`);
        values.push(updates.description || null);
      }

      if (updates.priceCredits !== undefined) {
        updateFields.push(`price_credits = $${paramIndex++}`);
        values.push(updates.priceCredits);
      }

      if (updates.status !== undefined) {
        // Validate status transition
        if (listing.status === 'sold_out' && updates.status === 'active') {
          // Can reactivate if stock is available
          if (listing.stock_available === null || listing.stock_available <= 0) {
            throw new BadRequestError('Cannot reactivate listing: no stock available');
          }
        }
        updateFields.push(`status = $${paramIndex++}`);
        values.push(updates.status);
      }

      if (updates.stockLimit !== undefined) {
        const newStockLimit = updates.stockLimit;
        const currentStockAvailable = listing.stock_available;

        // If setting stock limit, adjust stock_available
        if (newStockLimit !== null) {
          // If current stock is null (unlimited), set to new limit
          // If current stock exists, keep it but cap at new limit
          const newStockAvailable = currentStockAvailable === null
            ? newStockLimit
            : Math.min(currentStockAvailable, newStockLimit);

          updateFields.push(`stock_limit = $${paramIndex++}`);
          values.push(newStockLimit);
          updateFields.push(`stock_available = $${paramIndex++}`);
          values.push(newStockAvailable);

          // Auto-update status if stock becomes 0
          if (newStockAvailable <= 0 && listing.status === 'active') {
            updateFields.push(`status = $${paramIndex++}`);
            values.push('sold_out');
          }
        } else {
          // Removing stock limit (unlimited stock)
          updateFields.push(`stock_limit = $${paramIndex++}`);
          values.push(null);
          updateFields.push(`stock_available = $${paramIndex++}`);
          values.push(null);
        }
      }

      // Always update updated_at
      updateFields.push(`updated_at = CURRENT_TIMESTAMP`);

      if (updateFields.length === 0 && !updates.tags) {
        await client.query('COMMIT');
        const listings = await ListingService.getListings({ listingId });
        return listings[0];
      }

      if (updateFields.length > 0) {
        values.push(listingId);
        const updateQuery = `
          UPDATE marketplace_listings
          SET ${updateFields.join(', ')}
          WHERE id = $${paramIndex}
          RETURNING *
        `;

        await client.query(updateQuery, values);
      }

      // Update tags if provided
      if (updates.tags !== undefined) {
        await TagService.associateTagsWithListing(listingId, updates.tags, client);
      }

      await client.query('COMMIT');

      const updatedListings = await ListingService.getListings({ listingId });
      return updatedListings[0];
    } catch (error: any) {
      await client.query('ROLLBACK');

      if (error instanceof BadRequestError || error instanceof NotFoundError || error instanceof ForbiddenError) {
        throw error;
      }

      logger.error('Failed to update listing', {
        error: error?.message,
        listingId,
        creatorId,
        updates,
      });
      throw new InternalServerError('Failed to update listing');
    } finally {
      client.release();
    }
  }

  /**
   * Delete (soft delete) a listing owned by the creator
   */
  static async deleteListing(
    listingId: string,
    creatorId: string
  ): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Verify ownership
      const listingCheck = await client.query<{ id: string; seller_id: string; deleted_at: Date | null }>(
        `SELECT id, seller_id, deleted_at
         FROM marketplace_listings 
         WHERE id = $1
         FOR UPDATE`,
        [listingId]
      );

      if (listingCheck.rows.length === 0) {
        throw new NotFoundError('Listing not found');
      }

      const listing = listingCheck.rows[0];

      if (listing.seller_id !== creatorId) {
        throw new ForbiddenError('You do not have permission to delete this listing');
      }

      if (listing.deleted_at !== null) {
        throw new BadRequestError('Listing is already deleted');
      }

      // Soft delete by setting deleted_at and status to inactive
      await client.query(
        `UPDATE marketplace_listings
         SET deleted_at = CURRENT_TIMESTAMP,
             status = 'inactive',
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [listingId]
      );

      await client.query('COMMIT');
    } catch (error: any) {
      await client.query('ROLLBACK');

      if (error instanceof BadRequestError || error instanceof NotFoundError || error instanceof ForbiddenError) {
        throw error;
      }

      logger.error('Failed to delete listing', {
        error: error?.message,
        listingId,
        creatorId,
      });
      throw new InternalServerError('Failed to delete listing');
    } finally {
      client.release();
    }
  }

  /**
   * Get creator's listings with enhanced stats and analytics
   */
  static async getCreatorListings(
    creatorId: string,
    options: {
      status?: 'active' | 'paused' | 'sold_out' | 'inactive';
      includeDeleted?: boolean;
      page?: number;
      limit?: number;
      sortBy?: 'created_at' | 'updated_at' | 'total_sales' | 'price_credits';
      sortOrder?: 'asc' | 'desc';
    } = {}
  ): Promise<CreatorListingsResponse> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    const {
      status,
      includeDeleted = false,
      page = 1,
      limit = 20,
      sortBy = 'updated_at',
      sortOrder = 'desc',
    } = options;

    const offset = (page - 1) * limit;

    const client = await pool.connect();
    try {
      // Build WHERE conditions
      const conditions: string[] = [`ml.seller_id = $1`];
      const values: any[] = [creatorId];
      let paramIndex = 2;

      if (!includeDeleted) {
        conditions.push(`ml.deleted_at IS NULL`);
      }

      if (status) {
        conditions.push(`ml.status = $${paramIndex++}`);
        values.push(status);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      // Validate sortBy
      const validSortFields = ['created_at', 'updated_at', 'total_sales', 'price_credits'];
      const sortField = validSortFields.includes(sortBy) ? sortBy : 'updated_at';
      const sortDirection = sortOrder.toLowerCase() === 'asc' ? 'ASC' : 'DESC';

      // Get listings with purchase data for revenue calculation
      const listingsQuery = `
        SELECT
          ml.*,
          COALESCE(
            json_agg(
              DISTINCT jsonb_build_object(
                'id', ud.id,
                'name', ud.name,
                'variant_type', ud.variant_type,
                'image_data_url', ud.image_data_url
              )
            ) FILTER (WHERE ud.id IS NOT NULL),
            '[]'
          ) AS designs,
          COALESCE(SUM(dsp.credits_spent), 0)::INTEGER AS revenue,
          COUNT(dsp.id)::INTEGER AS sales_count
        FROM marketplace_listings ml
        LEFT JOIN user_designs ud ON ud.design_set_id = ml.design_set_id AND ud.deleted_at IS NULL
        LEFT JOIN design_set_purchases dsp ON dsp.listing_id = ml.id
        ${whereClause}
        GROUP BY ml.id
        ORDER BY ml.${sortField} ${sortDirection}
        LIMIT $${paramIndex++} OFFSET $${paramIndex++}
      `;

      values.push(limit, offset);

      const listingsResult = await client.query(listingsQuery, values);

      // Get total count for pagination
      const countQuery = `
        SELECT COUNT(DISTINCT ml.id) as total
        FROM marketplace_listings ml
        ${whereClause}
      `;
      const countResult = await client.query(countQuery, [creatorId, ...(status ? [status] : [])]);
      const total = parseInt(countResult.rows[0]?.total || '0', 10);

      // Get aggregate stats
      const statsQuery = `
        SELECT
          COUNT(*)::INTEGER as total_listings,
          COUNT(*) FILTER (WHERE status = 'active' AND deleted_at IS NULL)::INTEGER as active_listings,
          COUNT(*) FILTER (WHERE status = 'paused' AND deleted_at IS NULL)::INTEGER as paused_listings,
          COUNT(*) FILTER (WHERE status = 'sold_out' AND deleted_at IS NULL)::INTEGER as sold_out_listings,
          COALESCE(SUM(total_sales), 0)::INTEGER as total_sales,
          COALESCE(SUM(
            (SELECT SUM(credits_spent) FROM design_set_purchases WHERE listing_id = ml.id)
          ), 0)::INTEGER as total_revenue,
          COALESCE(AVG(price_credits), 0)::NUMERIC(10, 2) as average_price
        FROM marketplace_listings ml
        WHERE seller_id = $1 ${includeDeleted ? '' : 'AND deleted_at IS NULL'}
      `;
      const statsResult = await client.query(statsQuery, [creatorId]);

      const stats = statsResult.rows[0];

      const listings: ListingWithStats[] = listingsResult.rows.map((row: any) => ({
        id: row.id,
        design_set_id: row.design_set_id,
        seller_id: row.seller_id,
        seller_handle: row.seller_handle,
        title: row.title,
        description: row.description,
        price_credits: row.price_credits,
        status: row.status,
        total_sales: row.total_sales,
        stock_limit: row.stock_limit,
        stock_available: row.stock_available,
        created_at: row.created_at,
        updated_at: row.updated_at,
        designs: row.designs || [],
        revenue: parseInt(row.revenue || '0', 10),
        purchased: false, // Not relevant for creator's own listings
      }));

      return {
        listings,
        stats: {
          totalListings: parseInt(stats.total_listings || '0', 10),
          activeListings: parseInt(stats.active_listings || '0', 10),
          pausedListings: parseInt(stats.paused_listings || '0', 10),
          soldOutListings: parseInt(stats.sold_out_listings || '0', 10),
          totalSales: parseInt(stats.total_sales || '0', 10),
          totalRevenue: parseInt(stats.total_revenue || '0', 10),
          averagePrice: parseFloat(stats.average_price || '0'),
        },
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error: any) {
      logger.error('Failed to get creator listings', {
        error: error?.message,
        creatorId,
        options,
      });
      throw new InternalServerError('Failed to retrieve listings');
    } finally {
      client.release();
    }
  }

  /**
   * Bulk update listing statuses (pause/resume multiple listings)
   */
  static async bulkUpdateStatus(
    creatorId: string,
    listingIds: string[],
    status: 'active' | 'paused'
  ): Promise<{ updated: number; failed: number }> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    if (!listingIds || listingIds.length === 0) {
      throw new BadRequestError('At least one listing ID is required');
    }

    if (listingIds.length > 50) {
      throw new BadRequestError('Cannot update more than 50 listings at once');
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SET LOCAL TRANSACTION ISOLATION LEVEL SERIALIZABLE");

      // Verify ownership of all listings
      const ownershipCheck = await client.query<{ id: string; seller_id: string; status: string; stock_available: number | null }>(
        `SELECT id, seller_id, status, stock_available
         FROM marketplace_listings
         WHERE id = ANY($1::uuid[])
         FOR UPDATE`,
        [listingIds]
      );

      const ownedListings = ownershipCheck.rows.filter(row => row.seller_id === creatorId);
      const notOwnedIds = ownershipCheck.rows
        .filter(row => row.seller_id !== creatorId)
        .map(row => row.id);

      if (notOwnedIds.length > 0) {
        throw new ForbiddenError(`You do not have permission to update ${notOwnedIds.length} listing(s)`);
      }

      // Filter out listings that can't be activated (sold out with no stock)
      const validListings = ownedListings.filter(listing => {
        if (status === 'active' && listing.status === 'sold_out') {
          return listing.stock_available !== null && listing.stock_available > 0;
        }
        return true;
      });

      if (validListings.length === 0) {
        await client.query('COMMIT');
        return { updated: 0, failed: ownedListings.length };
      }

      const validIds = validListings.map(l => l.id);

      // Update status
      const updateResult = await client.query(
        `UPDATE marketplace_listings
         SET status = $1,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ANY($2::uuid[])
           AND deleted_at IS NULL`,
        [status, validIds]
      );

      await client.query('COMMIT');

      return {
        updated: updateResult.rowCount || 0,
        failed: ownedListings.length - validListings.length,
      };
    } catch (error: any) {
      await client.query('ROLLBACK');

      if (error instanceof BadRequestError || error instanceof ForbiddenError) {
        throw error;
      }

      logger.error('Failed to bulk update listing statuses', {
        error: error?.message,
        creatorId,
        listingIds,
        status,
      });
      throw new InternalServerError('Failed to update listing statuses');
    } finally {
      client.release();
    }
  }

  /**
   * Get a single listing with stats for a creator
   */
  static async getCreatorListing(
    listingId: string,
    creatorId: string
  ): Promise<ListingWithStats> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    const client = await pool.connect();
    try {
      const query = `
        SELECT
          ml.*,
          COALESCE(
            json_agg(
              DISTINCT jsonb_build_object(
                'id', ud.id,
                'name', ud.name,
                'variant_type', ud.variant_type,
                'image_data_url', ud.image_data_url
              )
            ) FILTER (WHERE ud.id IS NOT NULL),
            '[]'
          ) AS designs,
          COALESCE(SUM(dsp.credits_spent), 0)::INTEGER AS revenue
        FROM marketplace_listings ml
        LEFT JOIN user_designs ud ON ud.design_set_id = ml.design_set_id AND ud.deleted_at IS NULL
        LEFT JOIN design_set_purchases dsp ON dsp.listing_id = ml.id
        WHERE ml.id = $1 AND ml.seller_id = $2 AND ml.deleted_at IS NULL
        GROUP BY ml.id
      `;

      const result = await client.query(query, [listingId, creatorId]);

      if (result.rows.length === 0) {
        throw new NotFoundError('Listing not found');
      }

      const row = result.rows[0];
      return {
        id: row.id,
        design_set_id: row.design_set_id,
        seller_id: row.seller_id,
        seller_handle: row.seller_handle,
        title: row.title,
        description: row.description,
        price_credits: row.price_credits,
        status: row.status,
        total_sales: row.total_sales,
        stock_limit: row.stock_limit,
        stock_available: row.stock_available,
        created_at: row.created_at,
        updated_at: row.updated_at,
        designs: row.designs || [],
        revenue: parseInt(row.revenue || '0', 10),
        purchased: false,
      };
    } catch (error: any) {
      if (error instanceof NotFoundError) {
        throw error;
      }

      logger.error('Failed to get creator listing', {
        error: error?.message,
        listingId,
        creatorId,
      });
      throw new InternalServerError('Failed to retrieve listing');
    } finally {
      client.release();
    }
  }
}

