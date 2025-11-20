import { Request, Response } from 'express';
import { ListingService } from '../services/listingService';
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

    const { designSetId, title, description, priceCredits, sellerHandle, stockLimit, tags } = req.body;
    const listing = await ListingService.createListing(req.user.id, {
      designSetId,
      title,
      description,
      priceCredits,
      sellerHandle,
      stockLimit: stockLimit !== undefined ? stockLimit : null,
      tags: tags as string[] | undefined,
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
}
