import { Request, Response } from 'express';
import { MarketplaceService } from '../services/marketplaceService';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { UnauthorizedError } from '../../../shared/errors';

export class MarketplaceController {
  static getListings = asyncHandler(async (req: Request, res: Response) => {
    const { status, sellerId, search } = req.query;
    const buyerId = req.user?.id;

    const listings = await MarketplaceService.getListings({
      status: status as any,
      sellerId: sellerId as string | undefined,
      search: search as string | undefined,
      buyerId,
    });

    ApiResponseHelper.success(res, listings, 'Marketplace listings retrieved');
  });

  static createListing = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const { designSetId, title, description, priceCredits, sellerHandle, stockLimit } = req.body;
    const listing = await MarketplaceService.createListing(req.user.id, {
      designSetId,
      title,
      description,
      priceCredits,
      sellerHandle,
      stockLimit: stockLimit !== undefined ? stockLimit : null,
    });

    ApiResponseHelper.success(res, listing, 'Listing created', 201);
  });

  static purchase = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const { listingId, idempotencyKey } = req.body;
    const result = await MarketplaceService.purchaseListing(listingId, req.user.id, idempotencyKey);
    ApiResponseHelper.success(res, result, 'Purchase completed');
  });

  static wallet = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const wallet = await MarketplaceService.getWalletSummary(req.user.id);
    ApiResponseHelper.success(res, wallet, 'Wallet summary retrieved');
  });

  static claimCredits = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const wallet = await MarketplaceService.claimDailyCredits(req.user.id);
    ApiResponseHelper.success(res, wallet, 'Daily credits claimed');
  });
}
