import { PoolClient } from 'pg';
import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { BadRequestError, InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { ListingQueryService } from './listingQueryService';
import { MarketplaceListing, MarketplaceListingWithDesigns, ListingStatus } from './listingTypes';
import { ResellValidationService } from './resellValidationService';
import { StockService } from './stockService';
import { PurchaseService } from './purchaseService';
import { TagService } from './tagService';
import { DropService, DropConfig } from './dropService';

// Re-export types for backward compatibility
export type { ListingStatus, MarketplaceListing, MarketplaceListingWithDesigns } from './listingTypes';

const MIN_LISTING_PRICE = 10;
const MAX_LISTING_PRICE = 100_000;

/**
 * Service for marketplace listing operations
 * Orchestrates atomic services for listing management
 */
export class ListingService {
  /**
   * Get marketplace listings with optional filters
   * Delegates to ListingQueryService
   * @deprecated For pagination metadata, use ListingQueryService.getListings directly
   */
  static async getListings(
    params: {
      status?: ListingStatus;
      sellerId?: string;
      listingId?: string;
      search?: string;
      tags?: string[];
      minPrice?: number;
      maxPrice?: number;
      includeInactive?: boolean;
      buyerId?: string;
      sortBy?: 'relevance' | 'price' | 'sales' | 'created' | 'updated';
      sortOrder?: 'asc' | 'desc';
      limit?: number;
      offset?: number;
    } = {},
    clientOrPool?: PoolClient
  ): Promise<MarketplaceListingWithDesigns[]> {
    // Use backward-compatible method that returns array
    return ListingQueryService.getListingsArray(params, clientOrPool);
  }

  /**
   * Create a listing for a design set owned by the seller
   * Supports both regular listings and scarce sales drops
   */
  static async createListing(
    sellerId: string,
    input: {
      designSetId: string;
      title: string;
      description?: string;
      priceCredits: number;
      sellerHandle?: string;
      stockLimit?: number | null;
      tags?: string[];
      // Drop-specific fields
      isDrop?: boolean;
      dropStartTime?: Date | string;
      dropEndTime?: Date | string | null;
      dropTeaser?: string;
      collectionName?: string;
      rarity?: string;
      traits?: Array<{ trait_type: string; value: string }>;
    }
  ): Promise<MarketplaceListingWithDesigns> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    if (!sellerId) {
      throw new BadRequestError('Seller ID is required');
    }

    if (!input.designSetId || !input.title || !input.priceCredits) {
      throw new BadRequestError('designSetId, title, and priceCredits are required');
    }

    this.validatePrice(input.priceCredits);

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SET LOCAL TRANSACTION ISOLATION LEVEL SERIALIZABLE");

      // Validate ownership of the design set
      const setCheck = await client.query<{ design_set_id: string }>(
        `
          SELECT design_set_id 
          FROM user_designs 
          WHERE design_set_id = $1 AND user_id = $2
          LIMIT 1
          FOR SHARE
        `,
        [input.designSetId, sellerId]
      );

      if (setCheck.rows.length === 0) {
        throw new BadRequestError('Design set not found or does not belong to the seller');
      }

      // Validate reselling eligibility using atomic service
      await ResellValidationService.validateResellEligibility(
        client,
        input.designSetId,
        sellerId
      );

      // Ensure no other active listing for same set/seller exists
      const activeCheck = await client.query<{ id: string; status: string }>(
        `
          SELECT id, status
          FROM marketplace_listings 
          WHERE design_set_id = $1 AND seller_id = $2 AND status = 'active'
          LIMIT 1
          FOR UPDATE
        `,
        [input.designSetId, sellerId]
      );

      if (activeCheck.rows.length > 0) {
        throw new BadRequestError('An active listing for this set already exists');
      }

      // Handle drop configuration
      const isDrop = input.isDrop === true;
      let dropStartTime: Date | null = null;
      let dropEndTime: Date | null = null;
      let dropStatus: string | null = null;
      let dropTeaser: string | null = null;
      let dropCollectionName: string | null = null;
      let dropRarity: string | null = null;
      let dropTraits: any = null;
      let stockLimit: number | null = null;
      let stockAvailable: number | null = null;

      if (isDrop) {
        // Validate drop configuration
        if (!input.dropStartTime) {
          throw new BadRequestError('dropStartTime is required for drops');
        }

        dropStartTime = input.dropStartTime instanceof Date 
          ? input.dropStartTime 
          : new Date(input.dropStartTime);
        
        dropEndTime = input.dropEndTime 
          ? (input.dropEndTime instanceof Date ? input.dropEndTime : new Date(input.dropEndTime))
          : null;

        // Stock limit is required for drops (scarcity)
        if (!input.stockLimit || input.stockLimit < 1) {
          throw new BadRequestError('Stock limit is required for drops (minimum 1)');
        }

        stockLimit = input.stockLimit;
        stockAvailable = stockLimit;

        // Validate drop config
        DropService.validateDropConfig({
          dropStartTime,
          dropEndTime,
          stockLimit,
          dropTeaser: input.dropTeaser,
        });

        dropTeaser = input.dropTeaser || null;
        dropStatus = DropService.calculateDropStatus(dropStartTime, dropEndTime, stockAvailable, stockLimit);
        
        // NFT-style metadata (drops only)
        dropCollectionName = (input as any).collectionName || null;
        dropRarity = (input as any).rarity || null;
        dropTraits = (input as any).traits && Array.isArray((input as any).traits) && (input as any).traits.length > 0
          ? JSON.stringify((input as any).traits)
          : null;
      } else {
        // Regular listing: validate and calculate stock using atomic service
      StockService.validateStockLimit(input.stockLimit);
        stockLimit = input.stockLimit !== undefined ? input.stockLimit : null;
        stockAvailable = StockService.calculateInitialStock(stockLimit);
      }

      const result = await client.query<MarketplaceListing>(
        `
          INSERT INTO marketplace_listings (
            design_set_id,
            seller_id,
            seller_handle,
            title,
            description,
            price_credits,
            stock_limit,
            stock_available,
            is_drop,
            drop_start_time,
            drop_end_time,
            drop_status,
            drop_teaser,
            drop_collection_name,
            drop_rarity,
            drop_traits
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
          RETURNING *
        `,
        [
          input.designSetId,
          sellerId,
          input.sellerHandle || null,
          input.title,
          input.description || null,
          input.priceCredits,
          stockLimit,
          stockAvailable,
          isDrop,
          dropStartTime,
          dropEndTime,
          dropStatus,
          dropTeaser,
          dropCollectionName,
          dropRarity,
          dropTraits,
        ]
      );

      // Associate tags if provided
      if (input.tags && input.tags.length > 0) {
        await TagService.associateTagsWithListing(result.rows[0].id, input.tags, client);
      }

      await client.query('COMMIT');

      const listing = result.rows[0];
      
      // Invalidate cache for the new listing and related queries
      await ListingQueryService.invalidateListingCache(listing.id);
      
      // Also invalidate query caches since we added a new listing
      await ListingQueryService.invalidateAllQueryCache();
      
      const listings = await this.getListings({ listingId: listing.id });
      return listings[0];
    } catch (error: any) {
      await client.query('ROLLBACK');
      
      if (error?.code === '40001' || error?.code === '40P01') {
        logger.warn('Transaction serialization failure, should retry', {
          sellerId,
          designSetId: input.designSetId,
          errorCode: error.code,
        });
        throw new BadRequestError(
          'Transaction conflict detected. Please try again in a moment.'
        );
      }
      
      if (error?.code === '23505') {
        throw new BadRequestError('An active listing for this set already exists');
      }
      
      if (error instanceof BadRequestError) {
        throw error;
      }
      
      logger.error('Failed to create listing', {
        error: error?.message,
        errorCode: error?.code,
        stack: error?.stack,
        sellerId,
        designSetId: input.designSetId,
      });
      throw new InternalServerError('Failed to create listing');
    } finally {
      client.release();
    }
  }

  /**
   * Purchase a listing using credits
   * Delegates to PurchaseService
   */
  static async purchaseListing(
    listingId: string,
    buyerId: string,
    idempotencyKey?: string
  ) {
    return PurchaseService.executePurchase(listingId, buyerId, idempotencyKey);
  }

  private static validatePrice(priceCredits: number) {
    if (priceCredits < MIN_LISTING_PRICE) {
      throw new BadRequestError(`Price must be at least ${MIN_LISTING_PRICE} credits`);
    }
    if (priceCredits > MAX_LISTING_PRICE) {
      throw new BadRequestError(`Price cannot exceed ${MAX_LISTING_PRICE} credits`);
    }
  }
}

