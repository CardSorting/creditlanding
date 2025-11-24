import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAdmin } from '@/lib/api/auth';
import { apiRouteConfig } from '@/lib/api/route-config';
import { OrderService } from '../../../../../../../../../../../../server/src/domains/orders/services/orderService';

/**
 * GET /api/v1/admin/orders/stats
 * Get order statistics (admin only)
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  await requireAdmin(request);
  const stats = await OrderService.getOrderStats();
  return ApiResponseHelper.success(stats, 'Order statistics retrieved successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

