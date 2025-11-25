import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { AbandonedCartService } from '@server/domains/orders/services/abandonedCartService';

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

