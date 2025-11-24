import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { apiRouteConfig } from '@/lib/api/route-config';
import { OrderDiscountService } from '../../../../../../../../../../server/src/domains/orders/services/orderDiscountService';

/**
 * GET /api/v1/discounts/active
 * Get all active discounts
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const discounts = await OrderDiscountService.getActiveDiscounts();
  return ApiResponseHelper.success(discounts, 'Active discounts retrieved successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

