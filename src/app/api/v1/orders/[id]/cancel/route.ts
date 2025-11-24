import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { apiRouteConfig } from '@/lib/api/route-config';
import { OrderService } from '../../../../../../../../../../../../server/src/domains/orders/services/orderService';

/**
 * POST /api/v1/orders/:id/cancel
 * Cancel an order (user can cancel their own pending orders)
 */
export const POST = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const user = await requireAuth(request);
  const { id } = await params;
  
  await OrderService.cancelOrder(id, user.id);

  return ApiResponseHelper.success({ success: true }, 'Order cancelled successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

