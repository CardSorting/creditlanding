/**
 * Order Bulk Operations Controller
 */

import { Request, Response } from 'express';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { OrderBulkService, BulkOperation } from '../services/orderBulkService';
import { z } from 'zod';

const bulkOperationSchema = z.object({
  operation: z.enum(['update_status', 'add_tags', 'remove_tags', 'delete']),
  orderIds: z.array(z.string().uuid()).min(1).max(1000),
  params: z
    .object({
      status: z.enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled']).optional(),
      tags: z.array(z.string()).optional(),
      performedBy: z.string().optional(),
    })
    .optional(),
});

export class OrderBulkController {
  /**
   * POST /api/v1/admin/orders/bulk
   * Execute bulk operation on orders (admin only)
   */
  static executeBulkOperation = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const validated = bulkOperationSchema.parse(req.body);
    const operation: BulkOperation = {
      operation: validated.operation,
      orderIds: validated.orderIds,
      params: validated.params,
    };

    const result = await OrderBulkService.executeBulkOperation(operation, req.user.id);
    return ApiResponseHelper.success(res, result, 'Bulk operation completed');
  });
}

