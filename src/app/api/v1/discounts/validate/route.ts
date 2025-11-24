import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { validateRequest } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { z } from 'zod';
import { OrderDiscountService } from '../../../../../../../../../../server/src/domains/orders/services/orderDiscountService';

const validateDiscountSchema = z.object({
  code: z.string().min(1),
  orderAmount: z.number().min(0),
});

/**
 * POST /api/v1/discounts/validate
 * Validate a discount code
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  await requireAuth(request);
  const body = await request.json();
  
  const validated = validateRequest(body, validateDiscountSchema);
  const result = await OrderDiscountService.validateDiscount(validated.code, validated.orderAmount);
  
  return ApiResponseHelper.success(result, 'Discount validated successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

