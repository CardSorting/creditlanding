import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAdmin } from '@/lib/api/auth';
import { parseQueryParams } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { OrderAnalyticsService } from '../../../../../../../../../../server/src/domains/orders/services/orderAnalyticsService';

/**
 * GET /api/v1/admin/orders/trends
 * Get order trends (admin only)
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  await requireAdmin(request);
  const queryParams = parseQueryParams(request);
  
  const days = queryParams.days ? parseInt(queryParams.days as string, 10) : 30;
  const trends = await OrderAnalyticsService.getTrends(days);
  
  return ApiResponseHelper.success(trends, 'Order trends retrieved successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

