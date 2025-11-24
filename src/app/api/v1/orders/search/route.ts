import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { parseQueryParams } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { OrderSearchService, SearchFilters } from '../../../../../../../../server/src/domains/orders/services/orderSearchService';
import { OrderQueryDTO } from '../../../../../../../../server/src/domains/orders/dto';

/**
 * GET /api/v1/orders/search
 * Enhanced order search with multiple filters
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const queryParams = parseQueryParams(request);
  
  const dto = new OrderQueryDTO();
  const baseFilters = dto.validate(queryParams) as any;

  const filters: SearchFilters = {
    ...baseFilters,
    searchTerm: queryParams.searchTerm as string | undefined,
    orderNumber: queryParams.orderNumber as string | undefined,
    email: queryParams.email as string | undefined,
    tags: queryParams.tags ? (queryParams.tags as string).split(',') : undefined,
    dateFrom: queryParams.dateFrom ? new Date(queryParams.dateFrom as string) : undefined,
    dateTo: queryParams.dateTo ? new Date(queryParams.dateTo as string) : undefined,
    minQuantity: queryParams.minQuantity ? parseInt(queryParams.minQuantity as string, 10) : undefined,
    maxQuantity: queryParams.maxQuantity ? parseInt(queryParams.maxQuantity as string, 10) : undefined,
  };

  // If not admin, only show user's orders
  if (user.role !== 'admin') {
    filters.userId = user.id;
  }

  const result = await OrderSearchService.searchOrders(filters);
  return ApiResponseHelper.success(result, 'Orders retrieved successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

