/**
 * Avatar Marketplace Controller
 * Handles HTTP requests for avatar marketplace operations
 */

import { Request, Response } from 'express';
import { AvatarMarketplaceService } from '../services/avatarMarketplaceService';
import { AvatarMarketAnalytics } from '../services/avatarMarketAnalytics';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { BadRequestError, UnauthorizedError } from '../../../shared/errors';

export class AvatarMarketplaceController {
  /**
   * GET /api/v1/gemini/avatars/marketplace
   * Get avatar listings with filters
   */
  static getListings = asyncHandler(async (req: Request, res: Response) => {
    const status = req.query.status as any;
    const sellerId = req.query.sellerId as string | undefined;
    const minPrice = req.query.minPrice ? parseInt(req.query.minPrice as string, 10) : undefined;
    const maxPrice = req.query.maxPrice ? parseInt(req.query.maxPrice as string, 10) : undefined;
    const search = req.query.search as string | undefined;
    const sortBy = (req.query.sortBy as any) || 'created';
    const sortOrder = (req.query.sortOrder as 'asc' | 'desc') || 'desc';
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
    const offset = req.query.offset ? parseInt(req.query.offset as string, 10) : 0;
    const attributionType = req.query.attributionType 
      ? (req.query.attributionType as string).split(',').filter(Boolean)
      : undefined;
    const originalCreatorOnly = req.query.originalCreatorOnly === 'true';

    if (limit > 100) {
      throw new BadRequestError('Maximum limit is 100');
    }

    const result = await AvatarMarketplaceService.getListings({
      status,
      sellerId,
      minPrice,
      maxPrice,
      search,
      sortBy,
      sortOrder,
      limit,
      offset,
      attributionType: attributionType && attributionType.length > 0 ? attributionType : undefined,
      originalCreatorOnly: originalCreatorOnly || undefined,
    });

    ApiResponseHelper.success(res, result, 'Avatar listings retrieved successfully');
  });

  /**
   * POST /api/v1/gemini/avatars/:avatarId/list
   * Create a listing for an avatar
   */
  static createListing = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const userId = req.user.userId || req.user.id;
    if (!userId) {
      throw new UnauthorizedError('User ID not found');
    }

    const { avatarId } = req.params;
    const { title, description, priceCredits, sellerHandle } = req.body;

    if (!title || !priceCredits) {
      throw new BadRequestError('Title and priceCredits are required');
    }

    const listing = await AvatarMarketplaceService.createListing(userId, {
      avatarId,
      title,
      description,
      priceCredits,
      sellerHandle,
    });

    ApiResponseHelper.success(res, listing, 'Avatar listed successfully', 201);
  });

  /**
   * POST /api/v1/gemini/avatars/listings/:listingId/purchase
   * Purchase an avatar listing
   */
  static purchaseListing = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const userId = req.user.userId || req.user.id;
    if (!userId) {
      throw new UnauthorizedError('User ID not found');
    }

    const { listingId } = req.params;
    const { idempotencyKey } = req.body;

    const result = await AvatarMarketplaceService.purchaseListing(
      listingId,
      userId,
      idempotencyKey
    );

    ApiResponseHelper.success(res, result, 'Avatar purchased successfully');
  });

  /**
   * GET /api/v1/gemini/avatars/creators/:userId/stats
   * Get creator statistics
   */
  static getCreatorStats = asyncHandler(async (req: Request, res: Response) => {
    const { userId } = req.params;

    const stats = await AvatarMarketplaceService.getCreatorStats(userId);

    ApiResponseHelper.success(res, stats, 'Creator statistics retrieved successfully');
  });

  /**
   * GET /api/v1/gemini/avatars/creators/top
   * Get top creators
   */
  static getTopCreators = asyncHandler(async (req: Request, res: Response) => {
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;

    if (limit > 50) {
      throw new BadRequestError('Maximum limit is 50');
    }

    const creators = await AvatarMarketplaceService.getTopCreators(limit);

    ApiResponseHelper.success(res, creators, 'Top creators retrieved successfully');
  });

  /**
   * GET /api/v1/gemini/avatars/marketplace/stats
   * Get market statistics
   */
  static getMarketStats = asyncHandler(async (req: Request, res: Response) => {
    const stats = await AvatarMarketAnalytics.getMarketStats();
    ApiResponseHelper.success(res, stats, 'Market statistics retrieved successfully');
  });

  /**
   * GET /api/v1/gemini/avatars/marketplace/insights
   * Get comprehensive market insights
   */
  static getMarketInsights = asyncHandler(async (req: Request, res: Response) => {
    const insights = await AvatarMarketAnalytics.getMarketInsights();
    ApiResponseHelper.success(res, insights, 'Market insights retrieved successfully');
  });

  /**
   * GET /api/v1/gemini/avatars/marketplace/trending
   * Get trending avatars
   */
  static getTrending = asyncHandler(async (req: Request, res: Response) => {
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
    if (limit > 50) {
      throw new BadRequestError('Maximum limit is 50');
    }
    const trending = await AvatarMarketAnalytics.getTrendingAvatars(limit);
    ApiResponseHelper.success(res, trending, 'Trending avatars retrieved successfully');
  });

  /**
   * GET /api/v1/gemini/avatars/marketplace/price-history
   * Get price history
   */
  static getPriceHistory = asyncHandler(async (req: Request, res: Response) => {
    const days = req.query.days ? parseInt(req.query.days as string, 10) : 30;
    if (days > 365) {
      throw new BadRequestError('Maximum days is 365');
    }
    const history = await AvatarMarketAnalytics.getPriceHistory(days);
    ApiResponseHelper.success(res, history, 'Price history retrieved successfully');
  });

  /**
   * GET /api/v1/gemini/avatars/marketplace/floor-price
   * Get floor price with optional filters
   */
  static getFloorPrice = asyncHandler(async (req: Request, res: Response) => {
    const sellerId = req.query.sellerId as string | undefined;
    const minPrice = req.query.minPrice ? parseInt(req.query.minPrice as string, 10) : undefined;
    const maxPrice = req.query.maxPrice ? parseInt(req.query.maxPrice as string, 10) : undefined;
    const attributionType = req.query.attributionType as string | undefined;

    const floorPrice = await AvatarMarketAnalytics.getFloorPrice({
      sellerId,
      minPrice,
      maxPrice,
      attributionType,
    });

    ApiResponseHelper.success(res, { floorPrice }, 'Floor price retrieved successfully');
  });
}

