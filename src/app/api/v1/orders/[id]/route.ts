import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { BadRequestError } from '@/lib/api/error-handler';
import { apiRouteConfig } from '@/lib/api/route-config';
import { OrderService } from '../../../../../../../../../../server/src/domains/orders/services/orderService';

/**
 * GET /api/v1/orders/:id
 * Get a single order by ID
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const user = await requireAuth(request);
  const { id } = await params;
  
  if (!id) {
    throw new BadRequestError('Order ID is required');
  }

  // If not admin, verify ownership
  const userId = user.role !== 'admin' ? user.id : undefined;
  const order = await OrderService.getOrderById(id, userId);

  return ApiResponseHelper.success(order, 'Order retrieved successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

