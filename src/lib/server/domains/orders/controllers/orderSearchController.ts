/**
 * Order Search Controller
 */

import { Request, Response } from 'express';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { OrderSearchService, SearchFilters } from '../services/orderSearchService';
import { OrderQueryDTO } from '../dto';

export class OrderSearchController {
  /**
   * GET /api/v1/orders/search
   * Enhanced order search
   */
  static searchOrders = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const dto = new OrderQueryDTO();
    const baseFilters = dto.validate(req.query) as any;

    const filters: SearchFilters = {
      ...baseFilters,
      searchTerm: req.query.searchTerm as string | undefined,
      orderNumber: req.query.orderNumber as string | undefined,
      email: req.query.email as string | undefined,
      tags: req.query.tags ? (req.query.tags as string).split(',') : undefined,
      dateFrom: req.query.dateFrom ? new Date(req.query.dateFrom as string) : undefined,
      dateTo: req.query.dateTo ? new Date(req.query.dateTo as string) : undefined,
      minQuantity: req.query.minQuantity ? parseInt(req.query.minQuantity as string, 10) : undefined,
      maxQuantity: req.query.maxQuantity ? parseInt(req.query.maxQuantity as string, 10) : undefined,
    };

    // If not admin, only show user's orders
    if (req.user.role !== 'admin') {
      filters.userId = req.user.id;
    }

    const result = await OrderSearchService.searchOrders(filters);
    return ApiResponseHelper.success(res, result, 'Orders retrieved successfully');
  });
}

