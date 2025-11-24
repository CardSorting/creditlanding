import { Request, Response } from 'express';
import { WalletService } from '../domains/marketplace/services/walletService';
import { ApiResponseHelper } from '../shared/utils/response';
import { asyncHandler } from '../shared/middleware/errorHandler';
import { UnauthorizedError } from '../shared/errors';

/**
 * Controller for seller/wallet operations
 * Handles: wallet summary, credit claims, seller statistics
 */
export class SellerController {
  /**
   * GET /api/marketplace/seller/wallet
   * Get current user's wallet summary (balance, transactions, purchases, listings)
   */
  static getWallet = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const wallet = await WalletService.getWalletSummary(req.user.id);
    ApiResponseHelper.success(res, wallet, 'Wallet summary retrieved');
  });

  /**
   * POST /api/marketplace/seller/credits/claim
   * Claim daily free credits
   */
  static claimCredits = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const wallet = await WalletService.claimDailyCredits(req.user.id);
    ApiResponseHelper.success(res, wallet, 'Daily credits claimed');
  });

  /**
   * GET /api/marketplace/seller/listings
   * Get current user's listings (for seller dashboard)
   */
  static getMyListings = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const { status, includeInactive } = req.query;
    const listings = await WalletService.getMyListings(req.user.id, {
      status: status as any,
      includeInactive: includeInactive === 'true',
    });

    ApiResponseHelper.success(res, listings, 'Seller listings retrieved');
  });
}

