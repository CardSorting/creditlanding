import { Request, Response } from 'express';
import { ListingQueryService } from '../services/listingQueryService';
import { ListingService } from '../services/listingService';
import { PurchaseService } from '../services/purchaseService';
import { WalletService } from '../services/walletService';
import { CreditService } from '../services/creditService';
import { withTransaction } from '../utils/database';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { UnauthorizedError } from '../../../shared/errors';
import { PAGINATION } from '../constants';

/**
 * Marketplace Controller
 * 
 * Handles HTTP requests and delegates to specialized services.
 * Uses the new service architecture for better separation of concerns.
 */
export class MarketplaceController {
  /**
   * GET /api/v1/marketplace/listings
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

    const result = await ListingQueryService.getListings({
      status: status as any,
      sellerId: sellerId as string | undefined,
      search: search as string | undefined,
      tags: tagsArray,
      minPrice: minPrice ? parseInt(minPrice as string, 10) : undefined,
      maxPrice: maxPrice ? parseInt(maxPrice as string, 10) : undefined,
      sortBy: sortBy as any,
      sortOrder: sortOrder as any,
      limit: limit ? parseInt(limit as string, 10) : PAGINATION.DEFAULT_LIMIT,
      offset: offset ? parseInt(offset as string, 10) : 0,
      buyerId,
    });

    ApiResponseHelper.success(res, result, 'Marketplace listings retrieved');
  });

  /**
   * POST /api/v1/marketplace/listings
   * Create a new marketplace listing
   */
  static createListing = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const { designSetId, title, description, priceCredits, sellerHandle, stockLimit } = req.body;
    const listing = await ListingService.createListing(req.user.id, {
      designSetId,
      title,
      description,
      priceCredits,
      sellerHandle,
      stockLimit: stockLimit !== undefined ? stockLimit : null,
    });

    ApiResponseHelper.success(res, listing, 'Listing created', 201);
  });

  /**
   * POST /api/v1/marketplace/listings/:id/purchase
   * Purchase a marketplace listing
   */
  static purchase = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const { listingId } = req.params;
    const { idempotencyKey } = req.body;
    const result = await PurchaseService.executePurchase(listingId, req.user.id, idempotencyKey);
    ApiResponseHelper.success(res, result, 'Purchase completed');
  });

  /**
   * GET /api/v1/marketplace/wallet
   * Get wallet summary (balance, transactions, purchases, listings)
   */
  static wallet = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const wallet = await WalletService.getWalletSummary(req.user.id);
    ApiResponseHelper.success(res, wallet, 'Wallet summary retrieved');
  });

  /**
   * POST /api/v1/marketplace/wallet/claim
   * Claim daily free credits
   */
  static claimCredits = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const wallet = await withTransaction(async (client) => {
      return await CreditService.claimDailyCredits(client, req.user!.id);
    });

    ApiResponseHelper.success(res, wallet, 'Daily credits claimed');
  });
}
