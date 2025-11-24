import { Request, Response } from 'express';
import { ListingService } from '../services/listingService';
import { ListingQueryService } from '../services/listingQueryService';
import { MarketplaceTransactionCoordinator } from '../services/transactionCoordinator';
import { DropService } from '../services/dropService';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { UnauthorizedError, BadRequestError } from '../../../shared/errors';
import { PAGINATION } from '../constants';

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

    // Use ListingQueryService for paginated results with metadata
    const result = await ListingQueryService.getListings({
      status: status as any,
      sellerId: sellerId as string | undefined,
      search: search as string | undefined,
      tags: tagsArray,
      minPrice: minPrice ? parseInt(minPrice as string, 10) : undefined,
      maxPrice: maxPrice ? parseInt(maxPrice as string, 10) : undefined,
      sortBy: sortBy as any,
      sortOrder: sortOrder as 'asc' | 'desc' | undefined,
      limit: limit ? parseInt(limit as string, 10) : PAGINATION.DEFAULT_LIMIT,
      offset: offset ? parseInt(offset as string, 10) : 0,
      buyerId,
    });

    ApiResponseHelper.success(res, result, 'Marketplace listings retrieved');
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
      collectionName,
      rarity,
      traits,
      primaryVariantType,
    } = req.body;
    
    // If primaryVariantType is provided, add it as a special trait
    let finalTraits = traits || [];
    if (primaryVariantType && (primaryVariantType === 'alpha' || primaryVariantType === 'beta')) {
      // Remove existing _primary_variant trait if present
      finalTraits = finalTraits.filter((t: any) => t.trait_type !== '_primary_variant');
      // Add the new primary variant trait
      finalTraits.push({ trait_type: '_primary_variant', value: primaryVariantType });
    }
    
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
      collectionName,
      rarity,
      traits: finalTraits.length > 0 ? finalTraits : undefined,
    } as any);

    ApiResponseHelper.success(res, listing, 'Listing created', 201);
  });

  /**
   * POST /api/marketplace/listings/:id/purchase
   * Purchase a marketplace listing
   * Enhanced with rate limiting, fraud detection, tracing, and audit logging
   */
  static purchaseListing = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const { listingId } = req.params;
    const { idempotencyKey } = req.body;
    
    // Extract request metadata for fraud detection and rate limiting
    const ipAddress = req.ip || req.socket.remoteAddress || undefined;
    const userAgent = req.get('user-agent') || undefined;
    
    // Use centralized transaction coordinator with enhanced features
    const result = await MarketplaceTransactionCoordinator.executePurchase(
      listingId,
      req.user.id,
      idempotencyKey,
      {
        ipAddress,
        deviceFingerprint: userAgent, // Simplified - could use actual fingerprinting
      }
    );
    
    ApiResponseHelper.success(res, result, 'Purchase completed');
  });

  /**
   * DEPRECATED: Drop endpoints moved to /api/v1/drops domain
   * These methods are kept for backward compatibility but should use DropController instead
   * @deprecated Use DropController.getUpcomingDrops instead
   */
  static getUpcomingDrops = asyncHandler(async (req: Request, res: Response) => {
    const { limit = PAGINATION.DEFAULT_LIMIT, offset = 0 } = req.query;
    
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
   * DEPRECATED: Drop endpoints moved to /api/v1/drops domain
   * @deprecated Use DropController.getLiveDrops instead
   */
  static getLiveDrops = asyncHandler(async (req: Request, res: Response) => {
    const { limit = PAGINATION.DEFAULT_LIMIT, offset = 0 } = req.query;
    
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
   * DEPRECATED: Drop endpoints moved to /api/v1/drops domain
   * @deprecated Use DropController.updateDropStatuses instead
   */
  static updateDropStatuses = asyncHandler(async (req: Request, res: Response) => {
    const updatedCount = await DropService.updateAllDropStatuses();
    ApiResponseHelper.success(res, { updatedCount }, 'Drop statuses updated');
  });

  /**
   * DEPRECATED: Drop endpoints moved to /api/v1/drops domain
   * @deprecated Use DropController.getSellerDrops instead
   */
  static getSellerDrops = asyncHandler(async (req: Request, res: Response) => {
    const { sellerId } = req.params;
    const { status } = req.query;
    
    if (!sellerId) {
      throw new BadRequestError('Seller ID is required');
    }

    // Get all drops for seller
    const result = await ListingQueryService.getListings({
      sellerId,
      status: 'active', // Only show active listings
      includeInactive: false,
    });

    // Filter to drops only
    let drops = result.listings.filter(listing => listing.is_drop === true);

    // Enrich with drop info
    drops = drops.map(listing => {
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
    });

    // Filter by status if provided
    if (status && status !== 'all') {
      drops = drops.filter(d => {
        const dropStatus = d.dropInfo?.dropStatus || d.drop_status;
        return dropStatus === status;
      });
    }

    // Ensure uniqueness: Only one drop per design_set_id (like NFT mints)
    // Priority: live > upcoming > ended, then by most recent
    const uniqueDropsMap = new Map<string, typeof drops[0]>();
    
    for (const drop of drops) {
      const designSetId = drop.design_set_id;
      const existing = uniqueDropsMap.get(designSetId);
      
      if (!existing) {
        uniqueDropsMap.set(designSetId, drop);
      } else {
        // Prioritize: live > upcoming > ended
        const existingStatus = existing.dropInfo?.dropStatus || existing.drop_status;
        const newStatus = drop.dropInfo?.dropStatus || drop.drop_status;
        
        const statusPriority: Record<string, number> = {
          'live': 3,
          'upcoming': 2,
          'ended': 1,
        };
        
        const existingPriority = statusPriority[existingStatus || ''] || 0;
        const newPriority = statusPriority[newStatus || ''] || 0;
        
        if (newPriority > existingPriority) {
          uniqueDropsMap.set(designSetId, drop);
        } else if (newPriority === existingPriority) {
          // If same priority, prefer the most recent
          const existingDate = new Date(existing.created_at);
          const newDate = new Date(drop.created_at);
          if (newDate > existingDate) {
            uniqueDropsMap.set(designSetId, drop);
          }
        }
      }
    }

    const uniqueDrops = Array.from(uniqueDropsMap.values());

    // Sort: live first, then upcoming, then ended
    uniqueDrops.sort((a, b) => {
      const aStatus = a.dropInfo?.dropStatus || a.drop_status || '';
      const bStatus = b.dropInfo?.dropStatus || b.drop_status || '';
      const statusPriority: Record<string, number> = {
        'live': 3,
        'upcoming': 2,
        'ended': 1,
      };
      const aPriority = statusPriority[aStatus] || 0;
      const bPriority = statusPriority[bStatus] || 0;
      if (bPriority !== aPriority) {
        return bPriority - aPriority;
      }
      // Same status: sort by creation date (newest first)
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    ApiResponseHelper.success(res, uniqueDrops, 'Seller drops retrieved');
  });
}
