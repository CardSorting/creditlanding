/**
 * Credit Controller
 * 
 * Handles HTTP requests for credit operations
 * Uses CreditOperations facade for simplified operations
 */

import { Request, Response } from 'express';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { CreditOperations } from '../services/creditOperations';
import { ClaimDailyCreditsDTO, GetWalletSummaryDTO, GetTransactionsDTO } from '../dto';

export class CreditController {
  /**
   * POST /api/v1/credits/claim
   * Claim daily free credits
   */
  static claimDailyCredits = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const dto = new ClaimDailyCreditsDTO();
    dto.validate(req.body);

    const wallet = await CreditOperations.claimDailyCredits(req.user.id);

    return ApiResponseHelper.success(res, {
      balance: wallet.balance,
      message: 'Credits claimed successfully',
    }, 'Daily credits claimed successfully');
  });

  /**
   * GET /api/v1/credits/wallet
   * Get wallet summary
   */
  static getWalletSummary = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const dto = new GetWalletSummaryDTO();
    const validated = dto.validate(req.query) as any;

    const summary = await CreditOperations.getWalletSummary(req.user.id, {
      transactionLimit: validated.limit,
      includePurchases: validated.includePurchases,
    });

    return ApiResponseHelper.success(res, summary, 'Wallet summary retrieved successfully');
  });

  /**
   * GET /api/v1/credits/balance
   * Get current balance
   */
  static getBalance = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const balance = await CreditOperations.getBalance(req.user.id);

    return ApiResponseHelper.success(res, { balance }, 'Balance retrieved successfully');
  });

  /**
   * GET /api/v1/credits/transactions
   * Get transaction history
   */
  static getTransactions = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const dto = new GetTransactionsDTO();
    const validated = dto.validate(req.query) as any;

    const transactions = await CreditOperations.getTransactions(req.user.id, {
      limit: validated.limit,
      offset: validated.offset,
      type: validated.type,
      startDate: validated.startDate,
      endDate: validated.endDate,
    });

    return ApiResponseHelper.success(res, { transactions }, 'Transactions retrieved successfully');
  });
}

