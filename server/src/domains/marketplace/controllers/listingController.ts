import { Request, Response } from 'express';
import { ListingService } from '../services/listingService';
import { ListingQueryService } from '../services/listingQueryService';
import { DropService } from '../services/dropService';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { UnauthorizedError } from '../../../shared/errors';

/**
 * Controller for marketplace listing operations
 * Handles: browsing, creating, and purchasing listings
 */
export class ListingController {
  /**
   * GET /api/marketplace/listings
   * Get marketplace listings with optional filters
   */
  static getListings = asyncHandler(async (req: Request, res: Response) => {
    const {
      status,
      sellerId,
      search,
      tags,
      minPrice,
      maxPrice,
      sortBy,
      sortOrder,
      limit,
      offset,
    } = req.query;
    const buyerId = req.user?.id;

    // Parse tags array (comma-separated or array)
    let tagsArray: string[] | undefined;
    if (tags) {
      if (Array.isArray(tags)) {
        tagsArray = tags as string[];
      } else if (typeof tags === 'string') {
        tagsArray = tags.split(',').map(t => t.trim()).filter(t => t.length > 0);
      }
    }

    const listings = await ListingService.getListings({
      status: status as any,
      sellerId: sellerId as string | undefined,
      search: search as string | undefined,
      tags: tagsArray,
      minPrice: minPrice ? parseInt(minPrice as string, 10) : undefined,
      maxPrice: maxPrice ? parseInt(maxPrice as string, 10) : undefined,
      sortBy: sortBy as any,
      sortOrder: sortOrder as 'asc' | 'desc' | undefined,
      limit: limit ? parseInt(limit as string, 10) : undefined,
      offset: offset ? parseInt(offset as string, 10) : undefined,
      buyerId,
    });

    ApiResponseHelper.success(res, listings, 'Marketplace listings retrieved');
  });

  /**
   * POST /api/marketplace/listings
   * Create a new marketplace listing
   */
  static createListing = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const { 
      designSetId, 
      title, 
      description, 
      priceCredits, 
      sellerHandle, 
      stockLimit, 
      tags,
      // Drop fields
      isDrop,
      dropStartTime,
      dropEndTime,
      dropTeaser,
    } = req.body;
    
    const listing = await ListingService.createListing(req.user.id, {
      designSetId,
      title,
      description,
      priceCredits,
      sellerHandle,
      stockLimit: stockLimit !== undefined ? stockLimit : null,
      tags: tags as string[] | undefined,
      isDrop: isDrop === true,
      dropStartTime: dropStartTime ? new Date(dropStartTime) : undefined,
      dropEndTime: dropEndTime ? new Date(dropEndTime) : null,
      dropTeaser,
    });

    ApiResponseHelper.success(res, listing, 'Listing created', 201);
  });

  /**
   * POST /api/marketplace/listings/:id/purchase
   * Purchase a marketplace listing
   */
  static purchaseListing = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const { listingId } = req.params;
    const { idempotencyKey } = req.body;
    
    const result = await ListingService.purchaseListing(
      listingId,
      req.user.id,
      idempotencyKey
    );
    
    ApiResponseHelper.success(res, result, 'Purchase completed');
  });

  /**
   * GET /api/marketplace/drops/upcoming
   * Get upcoming drops (for countdown/anticipation)
   */
  static getUpcomingDrops = asyncHandler(async (req: Request, res: Response) => {
    const { limit = 20, offset = 0 } = req.query;
    
    const listings = await ListingQueryService.getListingsArray({
      status: 'active',
      limit: parseInt(limit as string, 10),
      offset: parseInt(offset as string, 10),
    });

    // Filter and enrich with drop info
    const drops = listings
      .filter(listing => listing.is_drop && listing.drop_status === 'upcoming')
      .map(listing => {
        const dropInfo = DropService.getDropInfo({
          is_drop: listing.is_drop,
          drop_start_time: listing.drop_start_time,
          drop_end_time: listing.drop_end_time,
          drop_status: listing.drop_status,
          drop_teaser: listing.drop_teaser,
          stock_limit: listing.stock_limit,
          stock_available: listing.stock_available,
        });
        return {
          ...listing,
          dropInfo,
        };
      })
      .sort((a, b) => {
        // Sort by drop start time (soonest first)
        const aTime = a.dropInfo?.dropStartTime?.getTime() || 0;
        const bTime = b.dropInfo?.dropStartTime?.getTime() || 0;
        return aTime - bTime;
      });

    ApiResponseHelper.success(res, drops, 'Upcoming drops retrieved');
  });

  /**
   * GET /api/marketplace/drops/live
   * Get currently live drops
   */
  static getLiveDrops = asyncHandler(async (req: Request, res: Response) => {
    const { limit = 20, offset = 0 } = req.query;
    
    const listings = await ListingQueryService.getListingsArray({
      status: 'active',
      limit: parseInt(limit as string, 10),
      offset: parseInt(offset as string, 10),
    });

    // Filter and enrich with drop info
    const drops = listings
      .filter(listing => listing.is_drop && listing.drop_status === 'live')
      .map(listing => {
        const dropInfo = DropService.getDropInfo({
          is_drop: listing.is_drop,
          drop_start_time: listing.drop_start_time,
          drop_end_time: listing.drop_end_time,
          drop_status: listing.drop_status,
          drop_teaser: listing.drop_teaser,
          stock_limit: listing.stock_limit,
          stock_available: listing.stock_available,
        });
        return {
          ...listing,
          dropInfo,
        };
      })
      .sort((a, b) => {
        // Sort by stock availability (lowest first for urgency)
        const aStock = a.dropInfo?.stockAvailable ?? Infinity;
        const bStock = b.dropInfo?.stockAvailable ?? Infinity;
        return aStock - bStock;
      });

    ApiResponseHelper.success(res, drops, 'Live drops retrieved');
  });

  /**
   * POST /api/marketplace/drops/update-statuses
   * Manually trigger drop status updates (also runs automatically via cron)
   */
  static updateDropStatuses = asyncHandler(async (req: Request, res: Response) => {
    const updatedCount = await DropService.updateAllDropStatuses();
    ApiResponseHelper.success(res, { updatedCount }, 'Drop statuses updated');
  });
}
