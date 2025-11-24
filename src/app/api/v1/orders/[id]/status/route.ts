import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAdmin } from '@/lib/api/auth';
import { validateRequest } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { OrderService } from '../../../../../../../../../../../../server/src/domains/orders/services/orderService';
import { UpdateOrderStatusDTO } from '../../../../../../../../../../../../server/src/domains/orders/dto';
import { BadRequestError } from '@/lib/api/error-handler';

/**
 * PATCH /api/v1/orders/:id/status
 * Update order status (admin only)
 */
export const PATCH = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  await requireAdmin(request);
  const { id } = await params;
  
  if (!id) {
    throw new BadRequestError('Order ID is required');
  }

  const body = await request.json();
  const dto = new UpdateOrderStatusDTO();
  const validated = dto.validate(body) as any;

  const order = await OrderService.updateOrderStatus(id, validated);

  return ApiResponseHelper.success(order, 'Order status updated successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

