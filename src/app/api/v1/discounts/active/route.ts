import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { apiRouteConfig } from '@/lib/api/route-config';
import { OrderDiscountService } from '@server/domains/orders/services/orderDiscountService';

/**
 * GET /api/v1/discounts/active
 * Get all active discounts
 */
export const GET = withErrorHandler(async (_request: NextRequest) => {
  const discounts = await OrderDiscountService.getActiveDiscounts();
  return ApiResponseHelper.success(discounts, 'Active discounts retrieved successfully');
});

// Route segment config for Next.js optimization
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

