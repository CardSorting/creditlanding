import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { BadRequestError } from '@/lib/server/api/error-handler';
import { OrderShippingLabelService } from '@server/domains/orders/services/orderShippingLabelService';

/**
 * GET /api/v1/orders/:id/shipping-label
 * Get shipping label
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  await requireAuth(request);
  const { id } = await params;
  
  if (!id) {
    throw new BadRequestError('Order ID is required');
  }

  const label = await OrderShippingLabelService.getLabel(id);
  return ApiResponseHelper.success(label, 'Shipping label retrieved successfully');
});

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

