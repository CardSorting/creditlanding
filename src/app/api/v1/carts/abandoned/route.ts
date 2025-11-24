import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { AbandonedCartService } from '@server/domains/orders/services/abandonedCartService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/carts/abandoned
 * Get user's abandoned carts
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const carts = await AbandonedCartService.getUserAbandonedCarts(user.id);
  return ApiResponseHelper.success(carts, 'Abandoned carts retrieved successfully');
});

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

