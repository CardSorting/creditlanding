import { Request, Response } from 'express';
import { WalletService } from '../services/walletService';
import { ListingQueryService } from '../services/listingQueryService';
import { CreditService } from '../services/creditService';
import { withTransaction } from '../utils/database';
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

    // Use ListingQueryService for paginated results
    const result = await ListingQueryService.getListings({
      sellerId: req.user.id,
      includeInactive: true,
      buyerId: req.user.id, // Include purchased status
    });

    ApiResponseHelper.success(res, result, 'Seller listings retrieved');
  });

  /**
   * POST /api/marketplace/seller/credits/claim
   * Claim daily free credits
   */
  static claimCredits = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    // Use WalletService which handles transaction internally
    const wallet = await WalletService.claimDailyCredits(req.user.id);

    ApiResponseHelper.success(res, wallet, 'Daily credits claimed');
  });
}
