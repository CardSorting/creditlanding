/**
 * Order Analytics Controller
 */

import { Request, Response } from 'express';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { OrderAnalyticsService, OrderAnalyticsFilters } from '../services/orderAnalyticsService';
import { requireRoles } from '../../../shared/middleware/auth';

export class OrderAnalyticsController {
  /**
   * GET /api/v1/admin/orders/analytics
   * Get order analytics (admin only)
   */
  static getAnalytics = asyncHandler(async (req: Request, res: Response) => {
    const filters: OrderAnalyticsFilters = {};

    if (req.query.startDate) {
      filters.startDate = new Date(req.query.startDate as string);
    }

    if (req.query.endDate) {
      filters.endDate = new Date(req.query.endDate as string);
    }

    if (req.query.status) {
      filters.status = req.query.status as any;
    }

    if (req.query.userId) {
      filters.userId = req.query.userId as string;
    }

    const analytics = await OrderAnalyticsService.getAnalytics(filters);
    ApiResponseHelper.success(res, analytics, 'Order analytics retrieved successfully');
  });

  /**
   * GET /api/v1/admin/orders/trends
   * Get order trends (admin only)
   */
  static getTrends = asyncHandler(async (req: Request, res: Response) => {
    const days = req.query.days ? parseInt(req.query.days as string, 10) : 30;
    const trends = await OrderAnalyticsService.getTrends(days);
    ApiResponseHelper.success(res, trends, 'Order trends retrieved successfully');
  });
}

