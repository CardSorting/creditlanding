import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAdmin } from '@/lib/api/auth';
import { parseQueryParams } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { OrderAnalyticsService, OrderAnalyticsFilters } from '../../../../../../../../../../server/src/domains/orders/services/orderAnalyticsService';

/**
 * GET /api/v1/admin/orders/analytics
 * Get order analytics (admin only)
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  await requireAdmin(request);
  const queryParams = parseQueryParams(request);
  
  const filters: OrderAnalyticsFilters = {};

  if (queryParams.startDate) {
    filters.startDate = new Date(queryParams.startDate as string);
  }

  if (queryParams.endDate) {
    filters.endDate = new Date(queryParams.endDate as string);
  }

  if (queryParams.status) {
    filters.status = queryParams.status as any;
  }

  if (queryParams.userId) {
    filters.userId = queryParams.userId as string;
  }

  const analytics = await OrderAnalyticsService.getAnalytics(filters);
  return ApiResponseHelper.success(analytics, 'Order analytics retrieved successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

