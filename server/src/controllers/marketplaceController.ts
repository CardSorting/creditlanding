import { Request, Response } from 'express';
import { MarketplaceService } from '../services/marketplaceService';
import { ApiResponseHelper } from '../utils/response';
import { asyncHandler } from '../middleware/errorHandler';
import { UnauthorizedError } from '../utils/errors';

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

    const { designSetId, title, description, priceCredits, sellerHandle } = req.body;
    const listing = await MarketplaceService.createListing(req.user.id, {
      designSetId,
      title,
      description,
      priceCredits,
      sellerHandle,
    });

    ApiResponseHelper.success(res, listing, 'Listing created', 201);
  });

  static purchase = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const { listingId } = req.body;
    const result = await MarketplaceService.purchaseListing(listingId, req.user.id);
    ApiResponseHelper.success(res, result, 'Purchase completed');
  });

  static wallet = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const wallet = await MarketplaceService.getWalletSummary(req.user.id);
    ApiResponseHelper.success(res, wallet, 'Wallet summary retrieved');
  });

  static grantCredits = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const { amount, reason } = req.body;
    const wallet = await MarketplaceService.grantCredits(req.user.id, amount, reason);
    ApiResponseHelper.success(res, wallet, 'Credits added');
  });
}

