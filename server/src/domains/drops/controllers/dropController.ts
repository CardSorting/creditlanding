/**
 * Drop Controller
 * Handles all drop-related API endpoints
 * 
 * SEPARATED FROM MARKETPLACE - Drops are a distinct NFT-style system
 */

import { Request, Response } from 'express';
import { ListingQueryService } from '../../marketplace/services/listingQueryService';
import { DropService } from '../services/dropService';
import { DropOwnershipService } from '../services/dropOwnershipService';
import { DropTransferService } from '../services/dropTransferService';
import { DropActivityService } from '../services/dropActivityService';
import { DropSecondaryMarketService } from '../services/dropSecondaryMarketService';
import { DropAnalyticsService } from '../services/dropAnalyticsService';
import { DropUserLookupService } from '../services/dropUserLookupService';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { BadRequestError, UnauthorizedError, NotFoundError } from '../../../shared/errors';

/**
 * Controller for drop operations
 * All endpoints are under /api/v1/drops (not /api/v1/marketplace/drops)
 */
export class DropController {
  /**
   * GET /api/v1/drops/upcoming
   * Get upcoming drops (scheduled but not yet live)
   */
  static getUpcomingDrops = asyncHandler(async (req: Request, res: Response) => {
    const { limit = 20, offset = 0 } = req.query;
    
    const result = await ListingQueryService.getListings({
      status: 'active',
      limit: parseInt(limit as string, 10),
      offset: parseInt(offset as string, 10),
    });

    // Filter and enrich with drop info
    const drops = result.listings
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
          drop_collection_name: (listing as any).drop_collection_name,
          drop_rarity: (listing as any).drop_rarity,
          drop_traits: (listing as any).drop_traits,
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
   * GET /api/v1/drops/live
   * Get currently live drops
   */
  static getLiveDrops = asyncHandler(async (req: Request, res: Response) => {
    const { limit = 20, offset = 0 } = req.query;
    
    const result = await ListingQueryService.getListings({
      status: 'active',
      limit: parseInt(limit as string, 10),
      offset: parseInt(offset as string, 10),
    });

    // Filter and enrich with drop info
    const drops = result.listings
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
          drop_collection_name: (listing as any).drop_collection_name,
          drop_rarity: (listing as any).drop_rarity,
          drop_traits: (listing as any).drop_traits,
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
   * GET /api/v1/drops/seller/:sellerId
   * Get unique drops for a seller (mirrors NFT mint uniqueness - one drop per design set)
   * Returns only the most relevant drop per design_set_id (prioritizing live > upcoming > ended)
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
        drop_collection_name: (listing as any).drop_collection_name,
        drop_rarity: (listing as any).drop_rarity,
        drop_traits: (listing as any).drop_traits,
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

  /**
   * POST /api/v1/drops/update-statuses
   * Manually trigger drop status updates (also runs automatically via cron)
   */
  static updateDropStatuses = asyncHandler(async (req: Request, res: Response) => {
    const updatedCount = await DropService.updateAllDropStatuses();
    ApiResponseHelper.success(res, { updatedCount }, 'Drop statuses updated');
  });

  /**
   * GET /api/v1/drops/collection
   * Get current user's drop collection (NFT-style wallet view)
   */
  static getMyCollection = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user;
    if (!user || !user.id) {
      throw new UnauthorizedError('Authentication required');
    }

    const { limit, offset, collectionName, rarity, listingId } = req.query;

    const result = await DropOwnershipService.getUserCollection(user.id, {
      limit: limit ? parseInt(limit as string, 10) : undefined,
      offset: offset ? parseInt(offset as string, 10) : undefined,
      collectionName: collectionName as string | undefined,
      rarity: rarity as string | undefined,
      listingId: listingId as string | undefined,
    });

    ApiResponseHelper.success(res, result, 'Collection retrieved');
  });

  /**
   * GET /api/v1/drops/collection/stats
   * Get collection statistics for current user
   */
  static getCollectionStats = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user;
    if (!user || !user.id) {
      throw new UnauthorizedError('Authentication required');
    }

    const stats = await DropOwnershipService.getCollectionStats(user.id);
    ApiResponseHelper.success(res, stats, 'Collection statistics retrieved');
  });

  /**
   * GET /api/v1/drops/collection/:tokenId
   * Get specific ownership token details
   */
  static getOwnershipToken = asyncHandler(async (req: Request, res: Response) => {
    const { tokenId } = req.params;

    if (!tokenId) {
      throw new BadRequestError('Token ID is required');
    }

    const token = await DropOwnershipService.getOwnershipToken(tokenId);
    if (!token) {
      throw new BadRequestError('Ownership token not found');
    }

    ApiResponseHelper.success(res, token, 'Ownership token retrieved');
  });

  /**
   * GET /api/v1/drops/:listingId/tokens
   * Get all ownership tokens for a specific drop
   */
  static getDropTokens = asyncHandler(async (req: Request, res: Response) => {
    const { listingId } = req.params;
    const { limit, offset } = req.query;

    if (!listingId) {
      throw new BadRequestError('Listing ID is required');
    }

    const result = await DropOwnershipService.getDropTokens(listingId, {
      limit: limit ? parseInt(limit as string, 10) : undefined,
      offset: offset ? parseInt(offset as string, 10) : undefined,
    });

    ApiResponseHelper.success(res, result, 'Drop tokens retrieved');
  });

  /**
   * GET /api/v1/drops/users/search
   * Search users by username/handle (for transfer recipient lookup)
   */
  static searchUsers = asyncHandler(async (req: Request, res: Response) => {
    const { q, limit } = req.query;

    if (!q || typeof q !== 'string' || q.length < 2) {
      throw new BadRequestError('Search query must be at least 2 characters');
    }

    const searchLimit = limit ? parseInt(limit as string, 10) : 10;
    const users = await DropUserLookupService.searchUsers(q, searchLimit);
    ApiResponseHelper.success(res, users, 'Users found');
  });

  /**
   * GET /api/v1/drops/users/:userId
   * Lookup user by ID (validate recipient exists)
   */
  static lookupUser = asyncHandler(async (req: Request, res: Response) => {
    const { userId } = req.params;

    if (!userId) {
      throw new BadRequestError('User ID is required');
    }

    const user = await DropUserLookupService.lookupUserById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    ApiResponseHelper.success(res, user, 'User found');
  });

  /**
   * POST /api/v1/drops/collection/:tokenId/transfer
   * Transfer ownership token to another user
   * Now includes proper validation and safety checks
   */
  static transferToken = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user;
    if (!user || !user.id) {
      throw new UnauthorizedError('Authentication required');
    }

    const { tokenId } = req.params;
    const { toUserId, transferType, note } = req.body;

    if (!toUserId) {
      throw new BadRequestError('Recipient user ID is required');
    }

    // Validate recipient exists
    const recipientExists = await DropUserLookupService.validateRecipient(toUserId);
    if (!recipientExists) {
      throw new BadRequestError('Recipient user does not exist or is invalid');
    }

    const transfer = await DropTransferService.transferToken(tokenId, user.id, toUserId, {
      transferType,
      note,
    });

    ApiResponseHelper.success(res, transfer, 'Token transferred successfully');
  });

  /**
   * GET /api/v1/drops/collection/:tokenId/transfers
   * Get transfer history (provenance) for a token
   */
  static getTransferHistory = asyncHandler(async (req: Request, res: Response) => {
    const { tokenId } = req.params;
    const history = await DropTransferService.getTransferHistory(tokenId);
    ApiResponseHelper.success(res, history, 'Transfer history retrieved');
  });

  /**
   * GET /api/v1/drops/collection/transfers
   * Get user's transfer history
   */
  static getUserTransferHistory = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user;
    if (!user || !user.id) {
      throw new UnauthorizedError('Authentication required');
    }

    const { limit, offset, direction } = req.query;
    const result = await DropTransferService.getUserTransferHistory(user.id, {
      limit: limit ? parseInt(limit as string, 10) : undefined,
      offset: offset ? parseInt(offset as string, 10) : undefined,
      direction: direction as 'sent' | 'received' | 'all' | undefined,
    });

    ApiResponseHelper.success(res, result, 'Transfer history retrieved');
  });

  /**
   * POST /api/v1/drops/collection/:tokenId/list
   * List an owned token for sale (secondary market)
   */
  static listForSale = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user;
    if (!user || !user.id) {
      throw new UnauthorizedError('Authentication required');
    }

    const { tokenId } = req.params;
    const { priceCredits } = req.body;

    if (!priceCredits || priceCredits <= 0) {
      throw new BadRequestError('Valid price is required');
    }

    const listing = await DropSecondaryMarketService.listForSale(tokenId, user.id, priceCredits);
    ApiResponseHelper.success(res, listing, 'Token listed for sale');
  });

  /**
   * POST /api/v1/drops/listings/:listingId/purchase
   * Purchase a listed token from secondary market
   */
  static purchaseListing = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user;
    if (!user || !user.id) {
      throw new UnauthorizedError('Authentication required');
    }

    const { listingId } = req.params;
    const result = await DropSecondaryMarketService.purchaseListing(listingId, user.id);
    ApiResponseHelper.success(res, result, 'Token purchased successfully');
  });

  /**
   * DELETE /api/v1/drops/listings/:listingId
   * Cancel a listing
   */
  static cancelListing = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user;
    if (!user || !user.id) {
      throw new UnauthorizedError('Authentication required');
    }

    const { listingId } = req.params;
    await DropSecondaryMarketService.cancelListing(listingId, user.id);
    ApiResponseHelper.success(res, {}, 'Listing cancelled');
  });

  /**
   * GET /api/v1/drops/listings
   * Get active secondary market listings
   */
  static getActiveListings = asyncHandler(async (req: Request, res: Response) => {
    const { limit, offset, listingId, sellerId, minPrice, maxPrice } = req.query;
    const result = await DropSecondaryMarketService.getActiveListings({
      limit: limit ? parseInt(limit as string, 10) : undefined,
      offset: offset ? parseInt(offset as string, 10) : undefined,
      listingId: listingId as string | undefined,
      sellerId: sellerId as string | undefined,
      minPrice: minPrice ? parseInt(minPrice as string, 10) : undefined,
      maxPrice: maxPrice ? parseInt(maxPrice as string, 10) : undefined,
    });

    ApiResponseHelper.success(res, result, 'Listings retrieved');
  });

  /**
   * GET /api/v1/drops/collection/:tokenId/activity
   * Get activity feed for a token
   */
  static getTokenActivity = asyncHandler(async (req: Request, res: Response) => {
    const { tokenId } = req.params;
    const { limit, offset } = req.query;
    const result = await DropActivityService.getTokenActivity(tokenId, {
      limit: limit ? parseInt(limit as string, 10) : undefined,
      offset: offset ? parseInt(offset as string, 10) : undefined,
    });

    ApiResponseHelper.success(res, result, 'Activity feed retrieved');
  });

  /**
   * GET /api/v1/drops/activity
   * Get recent activity feed (global or user-specific)
   */
  static getRecentActivity = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user;
    const { limit, offset, activityType } = req.query;

    let result;
    if (user?.id) {
      // User-specific activity
      result = await DropActivityService.getUserActivity(user.id, {
        limit: limit ? parseInt(limit as string, 10) : undefined,
        offset: offset ? parseInt(offset as string, 10) : undefined,
      });
    } else {
      // Global activity
      result = await DropActivityService.getRecentActivity({
        limit: limit ? parseInt(limit as string, 10) : undefined,
        offset: offset ? parseInt(offset as string, 10) : undefined,
        activityType: activityType as any,
      });
    }

    ApiResponseHelper.success(res, result, 'Activity feed retrieved');
  });

  /**
   * GET /api/v1/drops/:listingId/analytics
   * Get collection analytics (floor price, volume, rarity distribution)
   */
  static getCollectionAnalytics = asyncHandler(async (req: Request, res: Response) => {
    const { listingId } = req.params;
    const analytics = await DropAnalyticsService.getCollectionAnalytics(listingId);
    if (!analytics) {
      throw new BadRequestError('Collection not found');
    }
    ApiResponseHelper.success(res, analytics, 'Analytics retrieved');
  });

  /**
   * GET /api/v1/drops/collection/:tokenId/rarity
   * Get rarity score for a token
   */
  static getTokenRarity = asyncHandler(async (req: Request, res: Response) => {
    const { tokenId } = req.params;
    const rarity = await DropAnalyticsService.calculateRarityScore(tokenId);
    if (!rarity) {
      throw new BadRequestError('Token not found');
    }
    ApiResponseHelper.success(res, rarity, 'Rarity score retrieved');
  });

  /**
   * GET /api/v1/drops/:listingId/rarity-rankings
   * Get rarity rankings for a collection
   */
  static getRarityRankings = asyncHandler(async (req: Request, res: Response) => {
    const { listingId } = req.params;
    const { limit, offset } = req.query;
    const result = await DropAnalyticsService.getRarityRankings(listingId, {
      limit: limit ? parseInt(limit as string, 10) : undefined,
      offset: offset ? parseInt(offset as string, 10) : undefined,
    });

    ApiResponseHelper.success(res, result, 'Rarity rankings retrieved');
  });

  /**
   * GET /api/v1/drops/:listingId/floor-price
   * Get floor price for a drop collection
   */
  static getFloorPrice = asyncHandler(async (req: Request, res: Response) => {
    const { listingId } = req.params;
    const floorPrice = await DropSecondaryMarketService.getFloorPrice(listingId);
    ApiResponseHelper.success(res, { floorPrice }, 'Floor price retrieved');
  });
}

