import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { validateRequest } from '@/lib/server/api/validator';
import { z } from 'zod';
import { OrderDiscountService } from '@server/domains/orders/services/orderDiscountService';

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
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

