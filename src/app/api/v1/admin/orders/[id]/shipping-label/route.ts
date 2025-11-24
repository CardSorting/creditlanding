import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAdmin } from '@/lib/api/auth';
import { BadRequestError } from '@/lib/api/error-handler';
import { validateRequest } from '@/lib/api/validator';
import { z } from 'zod';
import { OrderShippingLabelService, CreateShippingLabelInput } from '../../../../../../../../../../../server/src/domains/orders/services/orderShippingLabelService';
import { apiRouteConfig } from '@/lib/api/route-config';

const createLabelSchema = z.object({
  carrier: z.string().min(1),
  service: z.string().min(1),
  dimensions: z.object({
    length: z.number().min(0),
    width: z.number().min(0),
    height: z.number().min(0),
    weight: z.number().min(0),
  }).optional(),
});

/**
 * POST /api/v1/admin/orders/:id/shipping-label
 * Generate shipping label (admin only)
 */
export const POST = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  await requireAdmin(request);
  const { id } = await params;
  
  if (!id) {
    throw new BadRequestError('Order ID is required');
  }

  const body = await request.json();
  const validated = validateRequest(body, createLabelSchema);
  
  const input: CreateShippingLabelInput = {
    orderId: id,
    carrier: validated.carrier,
    service: validated.service,
    dimensions: validated.dimensions,
  };

  const label = await OrderShippingLabelService.generateLabel(input);
  return ApiResponseHelper.created(label, 'Shipping label generated successfully');
});

export const config = apiRouteConfig.dynamic;

