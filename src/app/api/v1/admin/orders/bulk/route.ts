import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAdmin } from '@/lib/api/auth';
import { validateRequest } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { z } from 'zod';
import { OrderBulkService, BulkOperation } from '../../../../../../../../../../server/src/domains/orders/services/orderBulkService';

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

/**
 * POST /api/v1/admin/orders/bulk
 * Execute bulk operation on orders (admin only)
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAdmin(request);
  const body = await request.json();
  
  const validated = validateRequest(body, bulkOperationSchema);
  const operation: BulkOperation = {
    operation: validated.operation,
    orderIds: validated.orderIds,
    params: validated.params,
  };

  const result = await OrderBulkService.executeBulkOperation(operation, user.id);
  return ApiResponseHelper.success(result, 'Bulk operation completed');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

