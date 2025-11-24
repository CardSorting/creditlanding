/**
 * Abandoned Cart Controller
 */

import { Request, Response } from 'express';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { AbandonedCartService } from '../services/abandonedCartService';
import { requireRoles } from '../../../shared/middleware/auth';

export class AbandonedCartController {
  /**
   * GET /api/v1/carts/abandoned
   * Get user's abandoned carts
   */
  static getUserAbandonedCarts = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const carts = await AbandonedCartService.getUserAbandonedCarts(req.user.id);
    return ApiResponseHelper.success(res, carts, 'Abandoned carts retrieved successfully');
  });

  /**
   * GET /api/v1/admin/carts/abandoned/recovery
   * Get carts ready for recovery email (admin only)
   */
  static getCartsForRecovery = asyncHandler(async (req: Request, res: Response) => {
    const hoursAbandoned = req.query.hoursAbandoned 
      ? parseInt(req.query.hoursAbandoned as string, 10) 
      : 24;
    const limit = req.query.limit 
      ? parseInt(req.query.limit as string, 10) 
      : 100;

    const carts = await AbandonedCartService.getCartsForRecovery(hoursAbandoned, limit);
    return ApiResponseHelper.success(res, carts, 'Carts for recovery retrieved successfully');
  });
}

