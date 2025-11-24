import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAdmin } from '@/lib/api/auth';
import { parseQueryParams } from '@/lib/api/validator';
import { AbandonedCartService } from '../../../../../../../../../../server/src/domains/orders/services/abandonedCartService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/admin/carts/abandoned/recovery
 * Get carts ready for recovery email (admin only)
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  await requireAdmin(request);
  const queryParams = parseQueryParams(request);
  
  const hoursAbandoned = queryParams.hoursAbandoned 
    ? parseInt(queryParams.hoursAbandoned as string, 10) 
    : 24;
  const limit = queryParams.limit 
    ? parseInt(queryParams.limit as string, 10) 
    : 100;

  const carts = await AbandonedCartService.getCartsForRecovery(hoursAbandoned, limit);
  return ApiResponseHelper.success(carts, 'Carts for recovery retrieved successfully');
});

export const config = apiRouteConfig.dynamic;

