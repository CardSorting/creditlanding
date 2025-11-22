/**
 * Avatar Marketplace Controller
 * Handles HTTP requests for avatar marketplace operations
 */

import { Request, Response } from 'express';
import { AvatarMarketplaceService } from '../services/avatarMarketplaceService';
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
}

