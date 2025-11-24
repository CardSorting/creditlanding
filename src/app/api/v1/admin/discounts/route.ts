import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAdmin } from '@/lib/api/auth';
import { validateRequest } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { z } from 'zod';
import { OrderDiscountService, CreateDiscountInput } from '../../../../../../../../../../server/src/domains/orders/services/orderDiscountService';

const createDiscountSchema = z.object({
  code: z.string().min(1).max(50),
  name: z.string().max(255).optional(),
  description: z.string().optional(),
  discountType: z.enum(['percentage', 'fixed_amount', 'free_shipping']),
  discountValue: z.number().min(0),
  minimumOrderAmount: z.number().min(0).optional(),
  maximumDiscountAmount: z.number().min(0).optional(),
  usageLimit: z.number().int().min(1).optional(),
  startsAt: z.string().datetime().optional(),
  endsAt: z.string().datetime().optional(),
});

/**
 * POST /api/v1/admin/discounts
 * Create a discount code (admin only)
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  await requireAdmin(request);
  const body = await request.json();
  
  const validated = validateRequest(body, createDiscountSchema);
  const input: CreateDiscountInput = {
    code: validated.code,
    name: validated.name,
    description: validated.description,
    discountType: validated.discountType,
    discountValue: validated.discountValue,
    minimumOrderAmount: validated.minimumOrderAmount,
    maximumDiscountAmount: validated.maximumDiscountAmount,
    usageLimit: validated.usageLimit,
    startsAt: validated.startsAt ? new Date(validated.startsAt) : undefined,
    endsAt: validated.endsAt ? new Date(validated.endsAt) : undefined,
  };

  const discount = await OrderDiscountService.createDiscount(input);
  return ApiResponseHelper.created(discount, 'Discount created successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

