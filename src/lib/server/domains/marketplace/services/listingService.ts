import { PoolClient } from 'pg';
import { BadRequestError } from '../../../shared/errors';
import { ListingQueryService } from './listingQueryService';
import { ResellValidationService } from './resellValidationService';
import { MarketplaceTransactionCoordinator } from './transactionCoordinator';
import { TagService } from './tagService';
import { ERROR_MESSAGES, LISTING_STATUS } from '../constants';
import type { MarketplaceListing, MarketplaceListingWithDesigns, ListingStatus } from '../types';
import { withTransaction } from '../utils/database';
import { validateListingCreation, validateSellerId } from '../utils/validators';
import { configureDropFields } from '../utils/dropHelpers';

// Re-export types for backward compatibility
export type { ListingStatus, MarketplaceListing, MarketplaceListingWithDesigns } from '../types';

/**
 * Service for marketplace listing operations
 * 
 * Responsibilities:
 * - Orchestrate listing creation
 * - Coordinate validation across services
 * - Delegate to specialized services for queries and purchases
 * 
 * Does NOT:
 * - Handle queries (delegates to ListingQueryService)
 * - Handle purchases (delegates to MarketplaceTransactionCoordinator)
 * - Handle stock management (delegates to StockService)
 */
export class ListingService {
  /**
   * Get marketplace listings with optional filters
   * 
   * @deprecated For pagination metadata, use ListingQueryService.getListings directly
   * This method is kept for backward compatibility but should be replaced with ListingQueryService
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
    validateSellerId(sellerId);
    validateListingCreation(input);

    return await withTransaction(async (client) => {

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

      // Prevent drops from being created with carddesigner output (alpha/beta variants)
      if (input.isDrop === true) {
        const variantCheck = await client.query<{ variant_type: string }>(
          `
            SELECT variant_type 
            FROM user_designs 
            WHERE design_set_id = $1 AND variant_type IN ('alpha', 'beta')
            LIMIT 1
          `,
          [input.designSetId]
        );

        if (variantCheck.rows.length > 0) {
          throw new BadRequestError('Drops cannot be created with carddesigner output (alpha/beta variants). Please use designs from other sources.');
        }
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
          WHERE design_set_id = $1 AND seller_id = $2 AND status = $3
          LIMIT 1
          FOR UPDATE
        `,
        [input.designSetId, sellerId, LISTING_STATUS.ACTIVE]
      );

      if (activeCheck.rows.length > 0) {
        throw new BadRequestError('An active listing for this set already exists');
      }

      // Configure drop fields (handles both regular listings and drops)
      const dropConfig = configureDropFields({
        isDrop: input.isDrop,
        dropStartTime: input.dropStartTime,
        dropEndTime: input.dropEndTime,
        dropTeaser: input.dropTeaser,
        stockLimit: input.stockLimit,
        collectionName: input.collectionName,
        rarity: input.rarity,
        traits: input.traits,
      });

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
          dropConfig.stockLimit,
          dropConfig.stockAvailable,
          dropConfig.isDrop,
          dropConfig.dropStartTime,
          dropConfig.dropEndTime,
          dropConfig.dropStatus,
          dropConfig.dropTeaser,
          dropConfig.dropCollectionName,
          dropConfig.dropRarity,
          dropConfig.dropTraits,
        ]
      );

      // Associate tags if provided
      if (input.tags && input.tags.length > 0) {
        await TagService.associateTagsWithListing(result.rows[0].id, input.tags, client);
      }

      const listing = result.rows[0];
      
      // Publish event
      const { MarketplaceEventPublisher } = await import('../events/marketplaceEventPublisher');
      MarketplaceEventPublisher.publishListingCreated(
        await this.getListings({ listingId: listing.id }).then(l => l[0]),
        sellerId
      );
      
      // Invalidate cache for the new listing and related queries
      await ListingQueryService.invalidateListingCache(listing.id);
      
      // Also invalidate query caches since we added a new listing
      await ListingQueryService.invalidateAllQueryCache();
      
      const listings = await this.getListings({ listingId: listing.id });
      return listings[0];
    });
  }

  /**
   * Purchase a listing using credits
   * Uses centralized MarketplaceTransactionCoordinator
   */
  static async purchaseListing(
    listingId: string,
    buyerId: string,
    idempotencyKey?: string
  ) {
    return MarketplaceTransactionCoordinator.executePurchase(
      listingId,
      buyerId,
      idempotencyKey
    );
  }

}

