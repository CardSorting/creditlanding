import { Request, Response } from 'express';
import { WalletService } from '../services/walletService';
import { ListingService } from '../services/listingService';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { UnauthorizedError } from '../../../shared/errors';

/**
 * Controller for seller operations
 * Handles: wallet management, credits, seller dashboard
 */
export class SellerController {
  /**
   * GET /api/marketplace/seller/wallet
   * Get seller wallet information
   */
  static getWallet = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const wallet = await WalletService.getWallet(req.user.id);
    ApiResponseHelper.success(res, wallet, 'Wallet retrieved');
  });

  /**
   * GET /api/marketplace/seller/listings
   * Get seller's own listings
   */
  static getMyListings = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const listings = await ListingService.getListings({
      sellerId: req.user.id,
    });

    ApiResponseHelper.success(res, listings, 'Seller listings retrieved');
  });

  /**
   * POST /api/marketplace/seller/credits/claim
   * Claim credits from wallet
   */
  static claimCredits = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const result = await WalletService.claimCredits(req.user.id);
    ApiResponseHelper.success(res, result, 'Credits claimed');
  });
}
